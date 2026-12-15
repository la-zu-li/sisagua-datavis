import * as d3 from "d3";
import type {
  Sample,
  SamplesDataFilters,
  ParameterGroupCount,
  ParameterGroup,
} from "./data.types";
import { BRAZILLIAN_STATES_UF_LIST } from "../constants";

export function loadSamples() {
  return Promise.all(
    BRAZILLIAN_STATES_UF_LIST.map((uf) =>
      d3
        .csv(`data/split_amostras/split_amostras.${uf}.csv`, (row) => ({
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
        }))
        .catch(() => [] as Sample[]),
    ),
  ).then((parts) => parts.flat()) as Promise<Sample[]>;
}

export async function loadParameterGroups(): Promise<ParameterGroupCount[]> {
  const parts = await Promise.all(
    BRAZILLIAN_STATES_UF_LIST.map((uf) =>
      d3
        .csv(
          `data/split_grupos_parametros/split_grupos_parametros.${uf}.csv`,
          (row) => ({
            idAmostra: row["ID da amostra"] ?? "",
            grupoParametros: row["Grupo de parâmetros"] as ParameterGroup,
            quantidadeLeituras: Number(row["Quantidade de leituras"] ?? 0),
          }),
        )
        .catch(() => [] as ParameterGroupCount[]),
    ),
  );
  return parts.flat();
}
