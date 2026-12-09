/*
import * as d3 from "d3";
import { type BrazillianState } from "../constants";
import type { MunicipalitiesGeoJSON, MunicipalityFeature } from "./data.types";

export async function loadStateGeoData(
  uf: BrazillianState,
): Promise<MunicipalityFeature[]> {
  const json = (await d3.json(
    `data/geodata/minified/${uf}.min.json`,
  )) as MunicipalitiesGeoJSON;
  return json.features.map(
    ({ properties: { GEOCODIGO_SHORT, GEOCODIGO, NOME, UF }, ...rest }) => ({
      ...rest,
      properties: {
        geocodigo: GEOCODIGO_SHORT ?? GEOCODIGO,
        nomeMunicipio: NOME,
        uf: UF,
      },
    }),
  );
}
*/
import * as d3 from "d3";

import {
  BRAZILLIAN_STATES_LIST,
  type BrazillianState,
  type GeoSelection,
} from "../constants";

import type {
  MunicipalitiesGeoJSON,
  MunicipalityFeature,
} from "./data.types";

export async function loadStateGeoData(
  uf: GeoSelection,
): Promise<MunicipalityFeature[]> {

  // Se Brasil, carrega todos os estados.
  // Caso contrário, carrega somente a UF selecionada.
  const states: BrazillianState[] =
    uf === "BR"
      ? [...BRAZILLIAN_STATES_LIST]
      : [uf];

  const featuresByState = await Promise.all(
    states.map(async (state) => {
      const json = (await d3.json(
        `data/geodata/minified/${state}.min.json`,
      )) as MunicipalitiesGeoJSON;

      return json.features.map(
        ({
          properties: {
            GEOCODIGO_SHORT,
            GEOCODIGO,
            NOME,
            UF,
          },
          ...rest
        }) => ({
          ...rest,
          properties: {
            geocodigo: GEOCODIGO_SHORT ?? GEOCODIGO,
            nomeMunicipio: NOME,
            uf: UF,
          },
        }),
      );
    }),
  );

  // Junta os municípios de todos os estados
  return featuresByState.flat();
}
