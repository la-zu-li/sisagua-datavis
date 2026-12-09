import { useQuery } from "@tanstack/react-query";
import { loadParameterGroups } from "../data/loader";

export function useParameterGroupsData() {
  return useQuery({
    queryKey: ["parameterGroups"],
    queryFn: loadParameterGroups,
  });
}
