import type {
  Sample,
  SamplesDataFilters,
  ParameterGroupCount,
  ParameterGroup,
} from "./data.types";

export function filterSamplesData(
  samples: Sample[],
  {
    uf,
    dateStart,
    dateEnd,
    motivoColeta,
    tipoAbastecimento,
  }: SamplesDataFilters,
): Sample[] {
  let filteredSamples = samples;

  if (uf) filteredSamples = filteredSamples.filter((d) => d.uf === uf);

  if (dateEnd)
    filteredSamples = filteredSamples.filter(
      (d) => d.date <= new Date(dateEnd),
    );

  if (dateStart)
    filteredSamples = filteredSamples.filter(
      (d) => d.date >= new Date(dateStart),
    );

  if (motivoColeta) {
    filteredSamples = filteredSamples.filter(
      (d) => d.motivoColeta === motivoColeta,
    );
  }

  if (tipoAbastecimento) {
    filteredSamples = filteredSamples.filter(
      (d) => d.tipoAbastecimento === tipoAbastecimento,
    );
  }

  return filteredSamples;
}

export function filterParameterGroupsData(
  data: ParameterGroupCount[],
  parameterGroup?: ParameterGroup,
) {
  return parameterGroup
    ? data.filter((d) => d.grupoParametros === parameterGroup)
    : data;
}
