import { BRAZILLIAN_STATES_LIST } from "./constants.js";

/** @type {MunicipalitiesGeoJSON[]} */
const raw_jsons = await Promise.all(
  BRAZILLIAN_STATES_LIST.map((name) => {
    /** @type {Promise<MunicipalitiesGeoJSON>}*/
    const json = window.d3.json(`data/geodata/minified/${name}.min.json`);
    return json;
  }),
);

const allFeatureLists = raw_jsons.map((geojson) =>
  geojson.features,
);

export const stateGeoFeatures = Object.fromEntries(
  allFeatureLists.map((featureList, i) => [
    BRAZILLIAN_STATES_LIST[i],
    featureList,
  ]),
);

export let filteredGeoFeatures = allFeatureLists.flat();

export function filterGeoData(uf) {
  return (filteredGeoFeatures = stateGeoFeatures[uf]);
}
