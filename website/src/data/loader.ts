import * as d3 from "d3";
import type { Sample, DataFilters } from "./data.types";

export function countFormaAbastecimento(samples: Sample[]): {
  geocodigo: string;
  SAA: number;
  SAI: number;
  SAC: number;
}[] {
  const municipios = new Map();

  samples.forEach((d) => {
    const geocodigo = d["Código IBGE"];
    const tipo = d["Tipo da Forma de Abastecimento"];

    if (!municipios.has(geocodigo)) {
      municipios.set(geocodigo, {
        geocodigo,
        SAA: 0,
        SAI: 0,
        SAC: 0,
      });
    }

    municipios.get(geocodigo)[tipo]++;
  });
  return Array.from(municipios.values());
}

export function loadSamples() {
  return d3.csv("data/split_amostras.csv", (row) => ({
    ...row,
    date: new Date(row["Data da Coleta"]),
  })) as unknown as Promise<Sample[]>;
}
export function filterSamples(
  samples: Sample[],
  { uf, dateStart, dateEnd }: DataFilters,
): Sample[] {
  let filteredSamples = samples;
  if (uf) filteredSamples = filteredSamples.filter((d) => d.UF == uf);

  console.log(filteredSamples[0]);
  console.log(filteredSamples.length);

  if (dateEnd)
    filteredSamples = filteredSamples.filter(
      (d) => d.date <= new Date(dateEnd),
    );
  console.log(filteredSamples.length);

  if (dateStart)
    filteredSamples = filteredSamples.filter(
      (d) => d.date >= new Date(dateStart),
    );
  console.log(filteredSamples.length);

  console.log(uf, dateStart, dateEnd);

  return filteredSamples;
}
