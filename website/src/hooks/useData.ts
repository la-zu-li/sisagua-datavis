import { loadSamples, loadParameterGroups } from "../data/loader";
import { useQuery } from "@tanstack/react-query";

export function useSamplesData() {
  return useQuery({
    queryKey: ["data"],
    queryFn: loadSamples,
  });
}

export function useParameterGroupsData() {
  return useQuery({
    queryKey: ["parameterGroups"],
    queryFn: loadParameterGroups,
  });
}
