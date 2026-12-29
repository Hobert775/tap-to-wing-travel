import { queryOptions, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { getAdmin, getDashboard } from "./admin.functions";

export const adminQuery = queryOptions({
  queryKey: ["admin", "me"],
  queryFn: () => getAdmin(),
  staleTime: 0,
});

export function useDashboard() {
  const load = useServerFn(getDashboard);
  return useQuery({ queryKey: ["admin", "dashboard"], queryFn: () => load() });
}
