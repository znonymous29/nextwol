import useSWR from "swr";

export interface VersionInfo {
  version: string;
  buildTime: number;
  revision?: string;
  hasUpdate?: boolean;
  latestVersion?: string;
  updateUrl?: string;
}

/**
 * 获取版本信息
 */
export function useVersion(checkUpdate: boolean = false) {
  const url = checkUpdate ? "/api/version?check=true" : "/api/version";

  return useSWR<VersionInfo>(
    url,
    async (url: string) => {
      const resp = await fetch(url);
      if (!resp.ok) {
        throw new Error("获取版本信息失败");
      }
      return resp.json();
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      // 版本信息缓存 1 小时
      dedupingInterval: 60 * 60 * 1000,
    },
  );
}

/**
 * 格式化构建时间
 */
export function formatBuildTime(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * 格式化版本号显示
 */
export function formatVersion(version: string): string {
  return version.startsWith("v") ? version : `v${version}`;
}

