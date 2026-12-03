import { useMemo } from "react";

type AggFn<T, C> = (samples: T[]) => C[];

export function useTransformData<T, C>(
  samples: T[] | undefined,
  aggregateFn: AggFn<T, C>,
) {
  return useMemo(() => {
    if (!samples) return undefined;

    return aggregateFn(samples);
  }, [samples]);
}
