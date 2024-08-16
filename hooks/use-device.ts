import { Device } from "@/lib/types";
import { getBaseURL } from "@/lib/utils";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";

export function useGetDevice() {
  return useSWR<Device[]>(
    "api/device",
    async (url: string) => {
      const resp = await fetch(`${getBaseURL()}${url}`);
      return resp.json();
    },
    {
      revalidateOnFocus: false,
    },
  );
}

export function useCreateDevice(options?: any) {
  return useSWRMutation(
    "api/device",
    async (url: string, { arg }: { arg: Device }) => {
      const resp = await fetch(`${getBaseURL()}${url}`, {
        method: "POST",
        body: JSON.stringify(arg),
      });
      const result = await resp.json();
      if (!resp.ok) {
        const error = new Error(result.error);
        throw error;
      }
      return result;
    },
    options,
  );
}

export function useEditDevice(options?: any) {
  return useSWRMutation(
    "api/device",
    async (url: string, { arg }: { arg: Device }) => {
      const resp = await fetch(`${getBaseURL()}${url}`, {
        method: "PUT",
        body: JSON.stringify(arg),
      });
      const result = await resp.json();
      if (!resp.ok) {
        const error = new Error(result.error);
        throw error;
      }
      return result;
    },
    options,
  );
}

export function useDeleteDevice(options?: any) {
  return useSWRMutation(
    "api/device",
    async (url: string, { arg }: { arg: Device }) => {
      const resp = await fetch(`${getBaseURL()}${url}`, {
        method: "DELETE",
        body: JSON.stringify(arg),
      });
      const result = await resp.json();
      if (!resp.ok) {
        const error = new Error(result.error);
        throw error;
      }
      return result;
    },
    options,
  );
}

export function useGetDeviceIsOnline(device: Device) {
  return useSWR<boolean>(
    `api/device/${device.ip}`,
    async (url: string) => {
      const resp = await fetch(`${getBaseURL()}${url}`);
      return resp.json();
    },
    {
      refreshInterval: 8000,
      revalidateOnMount: false,
    },
  );
}

export function useWakeDevice(options?: any) {
  return useSWRMutation(
    "api/device/wake",
    async (url: string, { arg }: { arg: Device }) => {
      const resp = await fetch(`${getBaseURL()}${url}`, {
        method: "POST",
        body: JSON.stringify(arg),
      });
      await new Promise<void>((resolve) => {
        setTimeout(() => resolve(), 10000);
      });
    },
    options,
  );
}
