import duckdb
import pandas as pd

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


class DataLoader:

    def __init__(self, dataset_csv_path):
        self.db = f"""
            read_csv(
                '{dataset_csv_path}',
                encoding='cp1252',
                delim=';',
                header=true,
            )
        """

    def load_data(self):
        print("Filtering data...")
        query = f"""
            SELECT {", ".join([f'"{c}"' for c in  ALL_COLUMNS])}

            FROM {self.db}
        """
        return run_and_validate_query(query)
