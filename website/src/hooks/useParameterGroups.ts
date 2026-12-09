import { useQuery } from "@tanstack/react-query";
import { loadParameterGroups } from "../data/loader";

export function useParameterGroups() {
  return useQuery({
    queryKey: ["parameterGroups"],
    queryFn: loadParameterGroups,
  });
}