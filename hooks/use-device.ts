import { Device } from "@/lib/types";
import { getBaseURL, getRandomID } from "@/lib/utils";
import useSWR from "swr";
import useSWRMutation, { SWRMutationConfiguration } from "swr/mutation";

type UseSaveDevicesConfig = SWRMutationConfiguration<
  Device[],
  Error,
  "/api/device/save",
  Device[]
>;

const generatedID = getRandomID();

export function useDevice() {
  return useSWR<Device[]>(
    "/api/device",
    async (url: string) => {
      const resp = await fetch(`${getBaseURL()}${url}`);
      return resp.json();
    },
    {
      revalidateOnFocus: false,
    },
  );
}

export function useSaveDevice(options?: UseSaveDevicesConfig) {
  const { mutate } = useDevice();

  return useSWRMutation<Device[]>(
    "/api/device/save",
    async (url: string, { arg }: { arg: Device[] }) => {
      const resp = await (
        await fetch(`${getBaseURL()}${url}`, {
          method: "POST",
          body: JSON.stringify(arg),
        })
      ).json();
      const newDevices: Device[] = resp.map((item: Device) => ({
        ...item,
        id: generatedID(),
      }));
      await mutate(newDevices);
      return newDevices;
    },
    options,
  );
}
