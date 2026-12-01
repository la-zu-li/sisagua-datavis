import { loadSamples } from "../data/loader";
import { useQuery } from "@tanstack/react-query";

export function useData() {
  return useQuery({
    queryKey: ["data"],
    queryFn: loadSamples,
  });
}
