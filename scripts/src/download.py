import zipfile
from pathlib import Path
from urllib.request import urlretrieve

from .config import TMP_FOLDER, ZIP_PATH

DATASET_URL = (
    "https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/"
    + "SISAGUA/vigilancia_demais_parametros_csv.zip"
)


def download_dataset() -> Path:
    print("Downloading file...")
    urlretrieve(DATASET_URL, ZIP_PATH)

    print("Extracting...")
    with zipfile.ZipFile(ZIP_PATH, "r") as zip_ref:
        zip_ref.extractall(TMP_FOLDER)

    ZIP_PATH.unlink(missing_ok=True)

    csv_path = ZIP_PATH.with_suffix(".csv")
    return csv_path
