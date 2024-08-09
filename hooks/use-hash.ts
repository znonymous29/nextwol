import { getBaseURL } from "@/lib/utils";
import useSWR from "swr";

export function useHash() {
  return useSWR("api/hash", async (url: string) => {
    const resp = await fetch(`${getBaseURL()}${url}`);
    return resp.json();
  });
}
