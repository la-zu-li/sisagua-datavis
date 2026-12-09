import { useQuery } from "@tanstack/react-query";
import { loadStateGeoData } from "../data/geodata";
import type { GeoSelection } from "../data/data.types";
export function useGeoData(uf: GeoSelection) {
  return useQuery({
    queryKey: ["geodata", uf],
    queryFn: () => loadStateGeoData(uf!),
    enabled: uf !== null,
  });
}
