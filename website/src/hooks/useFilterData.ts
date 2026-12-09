import type { DataFilters } from "../data/data.types";
import { filterSamples } from "../data/loader";
import { useSamplesData } from "./useData";
import { useMemo } from "react";

export function useFilterData(filters: DataFilters) {
  const { data, ...rest } = useSamplesData();

  const filteredData = useMemo(() => {
    if (!data) return undefined;

    return filterSamples(data, filters);
  }, [data, filters]);

  return { data: filteredData, ...rest };
}
