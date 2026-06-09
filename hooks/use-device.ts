import { Device, LanDevice } from "@/lib/types";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";

export function useGetDevice() {
  return useSWR<Device[]>(
    "/api/device",
    async (url: string) => {
      const resp = await fetch(url);
      return resp.json();
    },
    {
      revalidateOnFocus: false,
    },
  );
}

export function useCreateDevice(options?: any) {
  return useSWRMutation(
    "/api/device",
    async (url: string, { arg }: { arg: Device }) => {
      const resp = await fetch(url, {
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
    "/api/device",
    async (url: string, { arg }: { arg: Device }) => {
      const resp = await fetch(url, {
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
    "/api/device",
    async (url: string, { arg }: { arg: Device }) => {
      const resp = await fetch(url, {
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
    `/api/device/${device.ip}`,
    async (url: string) => {
      const resp = await fetch(url);
      return resp.json();
    },
    {
      refreshInterval: 5000,
      revalidateOnMount: true,
      dedupingInterval: 5000, // 5秒内相同请求去重
      shouldRetryOnError: false, // 出错不重试，避免堆积
    },
  );
}

export function useWakeDevice(options?: any) {
  return useSWRMutation(
    "/api/device/wake",
    async (url: string, { arg }: { arg: Device }) => {
      const resp = await fetch(url, {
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

export function useScanLocalDevices(options?: any) {
  return useSWR<LanDevice[]>(
    "/api/device/scan",
    async (url: string) => {
      const resp = await fetch(url);
      return resp.json();
    },
    {
      revalidateOnFocus: false,
      ...options,
    },
  );
}

/**
 * 强制刷新扫描结果
 */
export function useRefreshScan() {
  return async () => {
    const resp = await fetch("/api/device/scan?refresh=true");
    if (!resp.ok) {
      throw new Error("刷新扫描失败");
    }
    return resp.json();
  };
}
