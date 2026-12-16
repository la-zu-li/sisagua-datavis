from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
TMP_FOLDER = PROJECT_ROOT / "tmp"
ZIP_PATH = TMP_FOLDER / "vigilancia_demais_parametros.zip"
DATA_FOLDER = PROJECT_ROOT / "website" / "data"

TMP_FOLDER.mkdir(parents=True, exist_ok=True)
DATA_FOLDER.mkdir(parents=True, exist_ok=True)

VMP_REFERENCE = PROJECT_ROOT / "docs" / "referencia_vmp_atual.csv"
