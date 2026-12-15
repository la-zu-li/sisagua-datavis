import { loadParameterGroups, loadStateSamples } from "../data/loader";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type BrazillianState } from "../data/data.types";
import { BRAZILLIAN_STATES_UF_LIST } from "../constants";

export function useStateSamplesData(uf: BrazillianState) {
  return useQuery({
    queryKey: ["samples", uf],
    queryFn: () => loadStateSamples(uf),
  });
}

export function useBrazilSamplesData() {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["samples"],
    queryFn: async () => {
      const samplesByState = await Promise.all(
        BRAZILLIAN_STATES_UF_LIST.map((uf) =>
          queryClient.query({
            queryKey: ["samples", uf],
            queryFn: () => loadStateSamples(uf!),
          }),
        ),
      );

      return samplesByState.flat();
    },
  });
}

export function useParameterGroupsData() {
  return useQuery({
    queryKey: ["parameter-groups"],
    queryFn: loadParameterGroups,
  });
}
