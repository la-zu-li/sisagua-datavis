import zipfile
from pathlib import Path
from urllib.request import urlretrieve

import duckdb
import numpy as np
import pandas as pd
from slugify import slugify

DATASET_URL = (
    "https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/"
    + "SISAGUA/vigilancia_demais_parametros_csv.zip"
)
PROJECT_ROOT = Path(__file__).resolve().parent.parent

TMP_FOLDER = PROJECT_ROOT / "tmp"
ZIP_PATH = TMP_FOLDER / "vigilancia_demais_parametros.zip"
CSV_PATH = ZIP_PATH.with_suffix(".csv")

DATA_FOLDER = PROJECT_ROOT / "website" / "data"

TMP_FOLDER.mkdir(parents=True, exist_ok=True)
DATA_FOLDER.mkdir(parents=True, exist_ok=True)

VMP_REFERENCE = PROJECT_ROOT / "docs" / "referencia_vmp_atual.csv"

print("Downloading file...")
urlretrieve(DATASET_URL, ZIP_PATH)

print("Extracting...")
with zipfile.ZipFile(ZIP_PATH, "r") as zip_ref:
    zip_ref.extractall(TMP_FOLDER)


DB = f"""
read_csv(
        '{CSV_PATH}',
        encoding='cp1252',
        delim=';',
        header=true,
    )
"""

SAMPLE_COLUMNS = [
    "Número da amostra",
    "Região Geográfica",
    "UF",
    "Regional de Saúde",
    "Município",
    "Código IBGE",
    "Motivo da coleta",
    "Tipo da Forma de Abastecimento",
    "Nome da Forma de Abastecimento",
    "Data da Coleta",
    "Procedência da Coleta",
    "Zona",
    "Categoria Área",
    "Área",
]

ANALYSIS_COLUMNS = [
    "Grupo de parâmetros",
    "Parâmetro (demais parâmetros)",
    "LD",
    "LQ",
    "Resultado",
]

ALL_COLUMNS = SAMPLE_COLUMNS + ANALYSIS_COLUMNS


def run_and_validate_query(query: str) -> pd.DataFrame:
    result = duckdb.sql(query)
    assert result is not None, "Query failed to execute."
    return result.df()


def filter_data(db):
    print("Filtering data...")
    query = f"""
        SELECT {", ".join([f'"{c}"' for c in  ALL_COLUMNS])}

        FROM {db}
    """
    return run_and_validate_query(query)


def get_parameters(db):
    print("Getting parameters summary...")
    return run_and_validate_query(f"""
    SELECT 
        "Grupo de parâmetros",
        "Parâmetro (demais parâmetros)",
        COUNT(*) AS "Número de registros"
    FROM "{db}"
    GROUP BY
        "Grupo de parâmetros",
        "Parâmetro (demais parâmetros)"
    ORDER BY
        "Grupo de parâmetros",
        "Parâmetro (demais parâmetros)"
    """)


def remove_unwanted_whitespace(df: pd.DataFrame) -> pd.DataFrame:
    for col in df.columns:
        if df[col].dtype == "object":
            df[col] = df[col].str.strip()
    return df


def separate_samples_and_analyses(data: pd.DataFrame):
    print("Separating samples and analyses...")

    samples = data[SAMPLE_COLUMNS].drop_duplicates().copy()
    samples.insert(0, "ID da amostra", range(1, len(samples) + 1))

    analyses = data.merge(
        samples,
        on=SAMPLE_COLUMNS,
        how="left",
        validate="many_to_one",
    )
    samples = samples.drop(columns=["Número da amostra"])

    analyses = analyses[["ID da amostra", "UF", *ANALYSIS_COLUMNS]]

    return samples, analyses


def split_analyses_by_type(df: pd.DataFrame) -> pd.DataFrame:

    df["TipoResultado"] = np.select(
        [
            df["Resultado"].eq("MENOR_LQ"),
            df["Resultado"].eq("MENOR_LD"),
        ],
        [
            "Menor que LQ",
            "Menor que LD",
        ],
        default="Quantificado",
    )
    df["Resultado"] = df["Resultado"].replace(["MENOR_LQ", "MENOR_LD"], np.nan)

    return df


def rename_parameters(df: pd.DataFrame) -> pd.DataFrame:
    df["Parâmetro (demais parâmetros)"] = (
        df["Parâmetro (demais parâmetros)"]
        .str.replace(r"\s*-\s*VMP:.*$", "", regex=True)
        .str.strip()
    )

    return df


def extract_vmp_from_parameter_dict(df: pd.DataFrame) -> pd.DataFrame:
    """
    Extracts the VMP (Valor Máximo Permitido) from the parameter description
    and adds it as a new column in the DataFrame.
    """
    df["VMP"] = (
        df["Parâmetro (demais parâmetros)"]
        .str.extract(r"VMP:\s*([\d.,]+)", expand=False)
        .str.replace(",", ".", regex=False)
        .astype(float)
    )

    df["UnidadeVMP"] = (
        df["Parâmetro (demais parâmetros)"]
        .str.extract(r"VMP:\s*[\d.,]+\s*(.*)$", expand=False)
        .str.strip()
    )

    return rename_parameters(df)


def use_vmps_from_reference(df: pd.DataFrame) -> pd.DataFrame:
    """
    Updates the VMP values in the DataFrame using a reference CSV file.
    """
    vmp_reference = pd.read_csv(VMP_REFERENCE, encoding="utf-8")

    for _, line in vmp_reference.iterrows():
        param = line["Parametro"]
        vmp = line["VMP_atual"]
        unit = line["UnidadeVMP"]

        df.loc[df["Parâmetro (demais parâmetros)"] == param, "VMP"] = vmp
        df.loc[df["Parâmetro (demais parâmetros)"] == param, "UnidadeVMP"] = unit

    df = df.drop_duplicates(subset=["Parâmetro (demais parâmetros)"])

    return df


def slugify_column(series: pd.Series) -> pd.Series:
    """Creates a new column with slugified parameter names for easier handling."""
    return series.apply(lambda x: slugify(x, separator="_"))


def build_parameter_summary(csv_path: str | Path) -> pd.DataFrame:
    """
    Builds a summary DataFrame with unique parameters, their groups, and VMPs.
    """

    parameters_count = get_parameters(csv_path)
    parameters_info = extract_vmp_from_parameter_dict(parameters_count)
    parameters_info = use_vmps_from_reference(parameters_info)

    parameters_info["Slug"] = slugify_column(
        parameters_info["Parâmetro (demais parâmetros)"]
    )

    return parameters_info


def save_data_in_parts_per_state(
    data: pd.DataFrame,
    base_name: str,
    keep_uf_column: bool = False,
) -> list[Path]:
    """
    Saves a DataFrame in a subfolder with separate CSV files for each state (UF).
    """
    saved_paths = []
    output_folder = DATA_FOLDER / base_name
    output_folder.mkdir(parents=True, exist_ok=True)

    for uf_csv_path in output_folder.glob(f"{base_name}.*.csv"):
        uf_csv_path.unlink(missing_ok=True)

    for uf, group in data.groupby("UF", sort=True):
        uf_csv_path = output_folder / f"{base_name}.{uf}.csv"
        output = group if keep_uf_column else group.drop(columns=["UF"])
        output.to_csv(uf_csv_path, index=False, encoding="utf-8")
        saved_paths.append(uf_csv_path)
        print(f"Filtered data for {uf} saved to: {uf_csv_path.absolute()}")

    return saved_paths


data = filter_data(DB)

# Remove unwanted whitespace
data = remove_unwanted_whitespace(data)

data = split_analyses_by_type(data)

print("Saving filtered data...")
filtered_csv_path = CSV_PATH.with_suffix(".filtered.csv")
data.drop("Número da amostra", axis=1).to_csv(
    filtered_csv_path,
    index=False,
    encoding="utf-8",
)

parameters_info = build_parameter_summary(filtered_csv_path)

print("Saving parameters summary...")
parameters_csv_path = DATA_FOLDER / "parameters_info.csv"
parameters_info.to_csv(
    parameters_csv_path,
    index=False,
    encoding="utf-8",
)


samples, analyses = separate_samples_and_analyses(data)

split_amostras_paths = save_data_in_parts_per_state(
    samples,
    "split_amostras",
    keep_uf_column=True,
)

analyses_csv_paths = save_data_in_parts_per_state(
    analyses,
    "split_leituras",
)


# Agrupa as leituras por amostra e grupo de parâmetros
grouped_parameters = (
    analyses.dropna(subset=["Grupo de parâmetros"])
    .groupby(["UF", "ID da amostra", "Grupo de parâmetros"])
    .size()
    .reset_index(name="Quantidade de leituras")
)

grouped_parameters_paths = save_data_in_parts_per_state(
    grouped_parameters,
    "split_grupos_parametros",
)

# ------------------------------------------

ZIP_PATH.unlink(missing_ok=True)

# Exibe os caminhos dos arquivos
print("Filtered data saved to:", filtered_csv_path.absolute())
print("Parameters summary saved to:", parameters_csv_path.absolute())
print("Split water samples data was saved to:", len(split_amostras_paths), "UF files")
print(
    "Split individual analysis data was saved to:", len(analyses_csv_paths), "UF files"
)
print("Split parameter groups saved to:", len(grouped_parameters_paths), "UF files")
# CSV_PATH.unlink(missing_ok=True)
# CSV_PATH.unlink(missing_ok=True)
