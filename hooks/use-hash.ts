import useSWR from "swr";

export function useHash() {
  return useSWR("/api/hash", async (url: string) => {
    const resp = await fetch(url);
    return resp.json();
  });
}
