import * as d3 from "d3";
import { type BrazillianState } from "../constants";
import type { MunicipalitiesGeoJSON } from "./data.types";

export async function loadStateGeoData(uf: BrazillianState) {
  const json = (await d3.json(
    `data/geodata/minified/${uf}.min.json`,
  )) as MunicipalitiesGeoJSON;
  return json.features;
}
