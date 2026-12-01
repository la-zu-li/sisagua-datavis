import { useQuery } from "@tanstack/react-query";
import { loadStateGeoData } from "../data/geodata";
import type { BrazillianState } from "../constants";

export function useGeoData(uf: BrazillianState) {
  return useQuery({
    queryKey: ["geodata", uf],
    queryFn: () => loadStateGeoData(uf!),
    enabled: uf !== null,
  });
}
