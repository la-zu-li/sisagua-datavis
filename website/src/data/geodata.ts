import * as d3 from "d3";
import { BRAZILLIAN_STATES_LIST, type BrazillianState } from "../constants";
import type { MunicipalitiesGeoJSON } from "./data.types";

const raw_jsons: MunicipalitiesGeoJSON[] = await Promise.all(
  BRAZILLIAN_STATES_LIST.map((name) => {
    const json = d3.json(`data/geodata/minified/${name}.min.json`);
    return json as Promise<MunicipalitiesGeoJSON>;
  }),
);

const allFeatureLists = raw_jsons.map((geojson) => geojson.features);

export const stateGeoFeatures = Object.fromEntries(
  allFeatureLists.map((featureList, i) => [
    BRAZILLIAN_STATES_LIST[i],
    featureList,
  ]),
);

export let filteredGeoFeatures = allFeatureLists.flat();

export async function loadStateGeoData(uf: BrazillianState) {
  const json = (await d3.json(
    `data/geodata/minified/${uf}.min.json`,
  )) as MunicipalitiesGeoJSON;
  return json.features;
}

export function filterGeoData(uf: BrazillianState) {
  return (filteredGeoFeatures = stateGeoFeatures[uf]);
}
