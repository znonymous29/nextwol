import { arpScan } from "@/lib/arp";
import { NextResponse } from "next/server";
import { IArpTableRow } from "@/lib/arp";

// 强制动态渲染，因为使用了 request.url
export const dynamic = "force-dynamic";

// 内存缓存
interface CacheEntry {
  data: IArpTableRow[];
  timestamp: number;
}

let scanCache: CacheEntry | null = null;

// 缓存过期时间（毫秒），默认5分钟
const CACHE_TTL = 5 * 60 * 1000;

/**
 * 检查缓存是否有效
 */
function isCacheValid(cache: CacheEntry | null): boolean {
  if (!cache) return false;
  const now = Date.now();
  return now - cache.timestamp < CACHE_TTL;
}

/**
 * 去重设备列表
 */
function deduplicateDevices(devices: IArpTableRow[]): IArpTableRow[] {
  const uniqueDevices = new Set<string>();
  return devices.filter((device) => {
    if (device.mac === "ff:ff:ff:ff:ff:ff") {
      return false;
    }
    const key = `${device.ip}-${device.mac}`;
    if (!uniqueDevices.has(key)) {
      uniqueDevices.add(key);
      return true;
    }
    return false;
  });
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const forceRefresh = url.searchParams.get("refresh") === "true";

    // 如果强制刷新或缓存无效，执行扫描
    if (forceRefresh || !isCacheValid(scanCache)) {
      console.log(
        forceRefresh ? "强制刷新ARP扫描缓存" : "缓存已过期，执行新的ARP扫描",
      );
      const rawRes = await arpScan();
      const res = deduplicateDevices(rawRes);

      // 更新缓存
      scanCache = {
        data: res,
        timestamp: Date.now(),
      };

      console.log(`扫描完成，发现 ${res.length} 个设备，缓存已更新`);
      return NextResponse.json(res);
    }

    // 返回缓存数据
    if (scanCache) {
      console.log(
        `返回缓存数据（${scanCache.data.length} 个设备），缓存年龄: ${Math.round((Date.now() - scanCache.timestamp) / 1000)}秒`,
      );
      return NextResponse.json(scanCache.data);
    }

    // 如果缓存为空（不应该发生），执行扫描
    const rawRes = await arpScan();
    const res = deduplicateDevices(rawRes);
    return NextResponse.json(res);
  } catch (error: any) {
    console.error("ARP扫描API错误:", error);
    return NextResponse.json(
      { error: error.message || "扫描失败" },
      { status: 500 },
    );
  }
}
