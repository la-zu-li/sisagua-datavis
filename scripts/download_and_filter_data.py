import zipfile
from pathlib import Path
from urllib.request import urlretrieve

import duckdb
import pandas as pd

DATASET_URL = (
    "https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/"
    + "SISAGUA/vigilancia_demais_parametros_csv.zip"
)
PROJECT_ROOT = Path(__file__).resolve().parent.parent

BASE_FOLDER = PROJECT_ROOT / "tmp"
ZIP_PATH = BASE_FOLDER / "vigilancia_demais_parametros.zip"
CSV_PATH = ZIP_PATH.with_suffix(".csv")

SPLIT_AMOSTRAS_PATH = PROJECT_ROOT / "website" / "data" / "split_amostras.csv"

BASE_FOLDER.mkdir(parents=True, exist_ok=True)

BASE_FOLDER.mkdir(exist_ok=True)
print("Downloading file...")
urlretrieve(DATASET_URL, ZIP_PATH)

print("Extracting...")
with zipfile.ZipFile(ZIP_PATH, "r") as zip_ref:
    zip_ref.extractall(BASE_FOLDER)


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

    analyses = analyses[["ID da amostra", *ANALYSIS_COLUMNS]]

    return samples, analyses


data = filter_data(DB)

# Remove unwanted whitespace
data["Parâmetro (demais parâmetros)"] = data[
    "Parâmetro (demais parâmetros)"
].str.strip()


print("Saving filtered data...")
filtered_csv_path = CSV_PATH.with_suffix(".filtered.csv")
data.drop("Número da amostra", axis=1).to_csv(
    filtered_csv_path,
    index=False,
    encoding="utf-8",
)

parameters = get_parameters(filtered_csv_path)

print("Saving parameters summary...")
parameters_csv_path = CSV_PATH.with_name("parameters.csv")
parameters.to_csv(
    parameters_csv_path,
    index=False,
    encoding="utf-8",
)
"""
samples, analyses = separate_samples_and_analyses(data)

samples_csv_path = SPLIT_AMOSTRAS_PATH.with_name("split_amostras.csv")
analyses_csv_path = CSV_PATH.with_name("split_leituras.csv")
samples.to_csv(samples_csv_path, index=False, encoding="utf-8")
analyses.to_csv(analyses_csv_path, index=False, encoding="utf-8")
"""
samples, analyses = separate_samples_and_analyses(data)

# Cria a pasta website/data caso ainda não exista
SPLIT_AMOSTRAS_PATH.parent.mkdir(parents=True, exist_ok=True)

# Salva samples em website/data
samples.to_csv(
    SPLIT_AMOSTRAS_PATH,
    index=False,
    encoding="utf-8",
)

# Salva analyses em tmp
analyses_csv_path = BASE_FOLDER / "split_leituras.csv"

analyses.to_csv(
    analyses_csv_path,
    index=False,
    encoding="utf-8",
)
# Separa amostras e leituras
samples, analyses = separate_samples_and_analyses(data)

# Cria a pasta website/data caso ainda não exista
SPLIT_AMOSTRAS_PATH.parent.mkdir(parents=True, exist_ok=True)

# Salva samples em website/data
samples.to_csv(
    SPLIT_AMOSTRAS_PATH,
    index=False,
    encoding="utf-8",
)

# Salva analyses em tmp
analyses_csv_path = BASE_FOLDER / "split_leituras.csv"

analyses.to_csv(
    analyses_csv_path,
    index=False,
    encoding="utf-8",
)


# Agrupamento das leituras por grupo e amostra


# Remove espaços indesejados dos grupos
analyses["Grupo de parâmetros"] = (
    analyses["Grupo de parâmetros"].astype("string").str.strip()
)

# Agrupa as leituras por amostra e grupo de parâmetros
grouped_parameters = (
    analyses
    .dropna(subset=["Grupo de parâmetros"])
    .groupby(
        ["ID da amostra", "Grupo de parâmetros"]
    )
    .size()
    .reset_index(name="Quantidade de leituras")
)

# Salva o resumo em website/data
SPLIT_GRUPOS_PATH = (
    PROJECT_ROOT / "website" / "data" / "split_grupos_parametros.csv"
)

grouped_parameters.to_csv(
    SPLIT_GRUPOS_PATH,
    index=False,
    encoding="utf-8",
)

# ------------------------------------------

ZIP_PATH.unlink(missing_ok=True)

# Exibe os caminhos dos arquivos
print("Filtered data saved to:", filtered_csv_path.absolute())
print("Parameters summary saved to:", parameters_csv_path.absolute())
print("Split water samples data was saved to:", SPLIT_AMOSTRAS_PATH.absolute())
print("Split individual analysis data was saved to:", analyses_csv_path.absolute())
print("Split parameter groups saved to:", SPLIT_GRUPOS_PATH.absolute())
# CSV_PATH.unlink(missing_ok=True)
