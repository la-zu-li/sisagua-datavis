import { useMemo } from "react";

type JoinFn<T1, T2, U> = (data1: T1[], data2: T2[]) => U[];

export function useJoinData<T1, T2, U>(
  data1: T1[] | undefined,
  data2: T2[] | undefined,
  joinFn: JoinFn<T1, T2, U>,
) {
  return useMemo(() => {
    if (!data1 || !data2) return undefined;

    return joinFn(data1, data2);
  }, [data1, data2]);
}
