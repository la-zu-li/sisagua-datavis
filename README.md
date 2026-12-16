# sisagua-datavis

A website with dashboards that show insights into the SISAGUA data.

## Data provisioning

The script [download_and_filter_data.py](./download_and_filter_data.py) downloads the raw SISAGUA data from its source, unzips is and filters it.
You must have python installed to run it.

It's highly recommended to run everything python-related in a virtual environment. While staying at the root directory of this repo, run:

```bash
python -m venv .venv
```

Activate the virtual environment:

```bash
source .venv/bin/activate
```

Install the python dependencies:

```bash
pip install -r requirements.txt
```

And finally, run the script. It should download the dataset and save a filtered version of it.

```bash
python -m scripts.download_and_filter_data
```

### Geodata

This repository has the [geodata](https://github.com/la-zu-li/municipal-brazilian-geodata/tree/ffb607eba9cf3e6d9683854dc8aa63bdf4a5d437) as a git submodule. If you haven't cloned it with `git clone --recurse-submodules`, run the following command:

```bash
git submodule update --init --recursive
```

That should automatically include the submodule files.

## Running the project

In order to run the project locally, npm must be installed. After ensuring that, go to the root directory of this repo and run:

```bash
npm install
```

This should install all the project dependencies. After that, run:

```bash
npm run dev
```

That should start the local development server.
