import { useQuery, useQueryClient } from "@tanstack/react-query";
import { loadStateGeoData } from "../data/geodata";
import type { BrazillianState, GeoSelection } from "../data/data.types";
import { BRAZILLIAN_STATES_UF_LIST } from "../constants";

export function useStateGeoData(uf: BrazillianState) {
  return useQuery({
    queryKey: ["geodata", uf],
    queryFn: () => loadStateGeoData(uf!),
    enabled: uf !== null,
  });
}

export function useBrazilGeoData() {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["geodata"],
    queryFn: async () => {
      const featuresByState = await Promise.all(
        BRAZILLIAN_STATES_UF_LIST.map((uf) =>
          queryClient.query({
            queryKey: ["geodata", uf],
            queryFn: () => loadStateGeoData(uf!),
          }),
        ),
      );

      return featuresByState.flat();
    },
  });
}
