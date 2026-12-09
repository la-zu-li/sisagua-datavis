import { useQuery } from "@tanstack/react-query";
import { loadStateGeoData } from "../data/geodata";
import type { BrazillianState } from "../constants";
import type { GeoSelection } from "../constants";
export function useGeoData(uf: GeoSelection) {
  return useQuery({
    queryKey: ["geodata", uf],
    queryFn: () => loadStateGeoData(uf!),
    enabled: uf !== null,
  });
}
