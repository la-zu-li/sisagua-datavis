import pandas as pd
from slugify import slugify


# TODO: handle numbers with commas in numeric columns
def remove_unwanted_whitespace(df: pd.DataFrame) -> pd.DataFrame:
    for col in df.columns:
        if df[col].dtype == "str":
            df[col] = df[col].str.strip()
    return df


def slugify_column(series: pd.Series) -> pd.Series:
    """Creates a new column with slugified parameter names for easier handling."""
    return series.apply(lambda x: slugify(x, separator="_"))
