import * as d3 from "d3";
import { type BrazillianState } from "../data/data.types";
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
