import type { ParameterGroup, SamplesDataFilters } from "../data/data.types";
import { filterSamplesData, filterParameterGroupsData } from "../data/filter";
import {
  useBrazilSamplesData,
  useStateSamplesData,
  useParameterGroupsData,
} from "./useData";
import { useMemo } from "react";
import type { UseQueryResult } from "@tanstack/react-query";

export function useFilterData<D, F>(
  useDataFn: () => UseQueryResult<D[], Error>,
  filterFn: (data: D[], filters: F) => D[],
  filters: F,
) {
  const { data, ...rest } = useDataFn();

  const filteredData = useMemo(() => {
    if (!data) return undefined;

    return filterFn(data, filters);
  }, [data, filters]);

  return { data: filteredData, ...rest };
}

export function useFilterSamplesData(filters: SamplesDataFilters) {
  const { uf } = filters;
  const useDataFn = uf ? () => useStateSamplesData(uf) : useBrazilSamplesData;
  return useFilterData(useDataFn, filterSamplesData, {
    ...filters,
    uf: undefined,
  });
}

export function useFilterParameterGroupsData(parameterGroup?: ParameterGroup) {
  return useFilterData(
    useParameterGroupsData,
    filterParameterGroupsData,
    parameterGroup,
  );
}
