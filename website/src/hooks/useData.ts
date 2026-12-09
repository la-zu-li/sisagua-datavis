import { loadSamples } from "../data/loader";
import { useQuery } from "@tanstack/react-query";

export function useSamplesData() {
  return useQuery({
    queryKey: ["data"],
    queryFn: loadSamples,
  });
}
