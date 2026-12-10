import * as d3 from "d3";
import type {
  Sample,
  DataFilters,
  ParameterGroupCount,
  ParameterGroup,
} from "./data.types";
import { BRAZILLIAN_STATES_UF_LIST } from "../constants";

export function loadSamples() {
  return Promise.all(
    BRAZILLIAN_STATES_UF_LIST.map((uf) =>
      d3.csv(`data/split_amostras/split_amostras.${uf}.csv`, (row) => ({
        idAmostra: row["ID da amostra"],
        regiaoGeografica: row["Região Geográfica"],
        uf: row["UF"],
        regionalSaude: row["Regional de Saúde"],
        nomeMunicipio: row["Município"],
        geocodigo: row["Código IBGE"],
        motivoColeta: row["Motivo da coleta"],
        tipoAbastecimento: row["Tipo da Forma de Abastecimento"],
        nomeAbastecimento: row["Nome da Forma de Abastecimento"],
        date: new Date(row["Data da Coleta"]),
        procedenciaColeta: row["Procedência da Coleta"],
        zona: row["Zona"],
        categoriaArea: row["Categoria Área"],
        nomeArea: row["Área"],
      })).catch(() => [] as Sample[]),
    ),
  ).then((parts) => parts.flat()) as Promise<Sample[]>;
}
export function filterSamples(
  samples: Sample[],
  { uf, dateStart, dateEnd }: DataFilters,
): Sample[] {
  let filteredSamples = samples;
  if (uf) filteredSamples = filteredSamples.filter((d) => d.uf == uf);

  // console.log(filteredSamples[0]);
  // console.log(filteredSamples.length);

  if (dateEnd)
    filteredSamples = filteredSamples.filter(
      (d) => d.date <= new Date(dateEnd),
    );
  // console.log(filteredSamples.length);

  if (dateStart)
    filteredSamples = filteredSamples.filter(
      (d) => d.date >= new Date(dateStart),
    );
  // console.log(filteredSamples.length);

  // console.log(uf, dateStart, dateEnd);

  return filteredSamples;
}

export async function loadParameterGroups(): Promise<ParameterGroupCount[]> {
  const parts = await Promise.all(
    BRAZILLIAN_STATES_UF_LIST.map((uf) =>
      d3.csv(`data/split_grupos_parametros/split_grupos_parametros.${uf}.csv`, (row) => ({
        idAmostra: row["ID da amostra"] ?? "",
        grupoParametros: row["Grupo de parâmetros"] as ParameterGroup,
        quantidadeLeituras: Number(row["Quantidade de leituras"] ?? 0),
      })).catch(() => [] as ParameterGroupCount[]),
    ),
  );
  return parts.flat();
}
