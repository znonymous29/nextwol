import { exec } from "child_process";
import { isIP } from "net";
import { promisify } from "util";
import os from "os";

const execAsync = promisify(exec);

export interface IArpTableRow {
  ip: string;
  mac: string;
  type: "static" | "dynamic" | "unknown";
}

export type IArpTable = IArpTableRow[];

interface NetworkInterface {
  address: string;
  netmask: string;
  cidr: number;
}

/**
 * 解析Windows ARP表行
 */
function parseWindowsRow(row: string): IArpTableRow | null {
  // Windows格式: "192.168.1.1   00-11-22-33-44-55   dynamic"
  const parts = row.trim().split(/\s+/);
  if (parts.length >= 2) {
    const ip = parts[0];
    const mac = parts[1];
    const type = parts[2] || "unknown";
    return isValidRow(ip, mac)
      ? {
          ip,
          mac: normalize(mac),
          type: type.toLowerCase() as "static" | "dynamic" | "unknown",
        }
      : null;
  }
  return null;
}

/**
 * 解析Unix/Linux ARP表行
 */
function parseUnixRow(row: string): IArpTableRow | null {
  // Linux格式: "? (192.168.1.1) at 00:11:22:33:44:55 [ether] on eth0"
  // 或者: "192.168.1.1 (192.168.1.1) at 00:11:22:33:44:55 [ether] on eth0"
  const patterns = [
    /.*?\(([\d.]+)\)\s+at\s+([0-9a-fA-F:]{17}|[0-9a-fA-F-]{17})/i,
    /.*?\(([\d.]+)\)\s+\w+\s+([0-9a-fA-F:]{17}|[0-9a-fA-F-]{17})/i,
    /([\d.]+)\s+([0-9a-fA-F:]{17}|[0-9a-fA-F-]{17})/i,
  ];

  for (const pattern of patterns) {
    const match = pattern.exec(row);
    if (match && match.length >= 3) {
      const ip = match[1];
      const mac = match[2];
      if (isValidRow(ip, mac)) {
        return {
          ip,
          mac: fixMAC(mac),
          type: "unknown",
        };
      }
    }
  }
  return null;
}

function isValidRow(ip: string, mac: string): boolean {
  return isIP(ip) !== 0 && isMAC(mac);
}

const normalize = (mac: string): string => mac.replace(/-/g, ":").toLowerCase();

const fixMAC = (mac: string): string =>
  normalize(mac)
    .split(":")
    .map((part) => part.padStart(2, "0"))
    .join(":");

const isMAC = (mac: string): boolean =>
  /^([0-9A-F]{2}[:-]){5}([0-9A-F]{2})$/i.test(mac);

/**
 * 判断IP是否属于虚拟网络（Docker、VMware、VPN等）
 * 这些网络通常不应该出现在LAN扫描结果中
 */
function isVirtualNetwork(ip: string): boolean {
  const parts = ip.split(".").map(Number);

  // Docker默认网桥网络: 172.16.0.0/12 (172.16.0.0 - 172.31.255.255)
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) {
    return true;
  }

  // VMware虚拟网络: 192.168.x.0/24 (常见的VMware NAT网络)
  // VirtualBox: 192.168.56.0/24
  if (parts[0] === 192 && parts[1] === 168) {
    // 56.x 是 VirtualBox host-only 网络
    if (parts[2] === 56) {
      return true;
    }
  }

  // 链路本地地址: 169.254.0.0/16
  if (parts[0] === 169 && parts[1] === 254) {
    return true;
  }

  return false;
}

/**
 * 获取本地网络接口信息（过滤虚拟网络）
 */
function getNetworkInterfaces(): NetworkInterface[] {
  const interfaces: NetworkInterface[] = [];
  const networkInterfaces = os.networkInterfaces();

  for (const name of Object.keys(networkInterfaces)) {
    const iface = networkInterfaces[name];
    if (!iface) continue;

    for (const addr of iface) {
      if (addr.family === "IPv4" && !addr.internal && addr.netmask) {
        // 过滤虚拟网络接口
        if (isVirtualNetwork(addr.address)) {
          console.log(`跳过虚拟网络接口: ${name} (${addr.address})`);
          continue;
        }

        const cidr = calculateCIDR(addr.netmask);
        interfaces.push({
          address: addr.address,
          netmask: addr.netmask,
          cidr,
        });
      }
    }
  }

  return interfaces;
}

/**
 * 计算CIDR前缀长度
 */
function calculateCIDR(netmask: string): number {
  const parts = netmask.split(".").map(Number);
  let cidr = 0;
  for (const part of parts) {
    cidr += part.toString(2).split("1").length - 1;
  }
  return cidr;
}

/**
 * 生成子网内的所有IP地址
 */
function generateIPRange(address: string, netmask: string): string[] {
  const ipParts = address.split(".").map(Number);
  const maskParts = netmask.split(".").map(Number);

  // 计算网络地址
  const networkParts = ipParts.map((part, i) => part & maskParts[i]);

  // 计算主机位数（通过计算掩码中0的个数）
  let hostBits = 0;
  for (const part of maskParts) {
    const inverted = 255 - part;
    // 计算inverted中1的个数
    hostBits += inverted.toString(2).split("1").length - 1;
  }

  // 计算可用的主机数量
  const totalHosts = Math.pow(2, hostBits);

  // 限制扫描范围，避免扫描过大的子网（如/8或/16）
  // 对于常见的/24子网，最多扫描254个IP
  const maxScan = 254;
  const scanCount = Math.min(totalHosts - 2, maxScan); // 减去网络地址和广播地址

  const ips: string[] = [];
  const networkAddr = networkParts.join(".");
  const broadcastAddr = getBroadcastAddress(networkParts, maskParts);

  // 简化：对于/24子网，直接生成1-254
  // 对于其他子网，按需生成
  if (hostBits <= 8) {
    // /24或更小的子网
    const start = networkParts[3] + 1;
    const end = Math.min(start + scanCount, networkParts[3] + totalHosts - 1);

    for (
      let lastOctet = start;
      lastOctet <= end && ips.length < scanCount;
      lastOctet++
    ) {
      if (lastOctet > 255) break;
      const ip = `${networkParts[0]}.${networkParts[1]}.${networkParts[2]}.${lastOctet}`;
      if (ip !== networkAddr && ip !== broadcastAddr) {
        ips.push(ip);
      }
    }
  } else {
    // 更大的子网，需要更复杂的计算
    // 为了性能，只扫描前254个IP
    for (
      let host = 1;
      host <= scanCount + 1 && ips.length < scanCount;
      host++
    ) {
      // 将主机号加到最后一个八位组
      const lastOctet = (networkParts[3] + host) % 256;
      const carry3 = Math.floor((networkParts[3] + host) / 256);
      const thirdOctet = (networkParts[2] + carry3) % 256;
      const carry2 = Math.floor((networkParts[2] + carry3) / 256);
      const secondOctet = (networkParts[1] + carry2) % 256;
      const carry1 = Math.floor((networkParts[1] + carry2) / 256);
      const firstOctet = (networkParts[0] + carry1) % 256;

      const ip = `${firstOctet}.${secondOctet}.${thirdOctet}.${lastOctet}`;

      // 跳过网络地址和广播地址
      if (ip !== networkAddr && ip !== broadcastAddr) {
        ips.push(ip);
      }
    }
  }

  return ips;
}

/**
 * 计算广播地址
 */
function getBroadcastAddress(
  networkParts: number[],
  maskParts: number[],
): string {
  return networkParts
    .map((part, i) => (part & maskParts[i]) | (~maskParts[i] & 255))
    .join(".");
}

/**
 * 使用arping批量发送ARP请求（最快的方法，但需要root权限）
 */
async function batchArping(ips: string[]): Promise<void> {
  // arping -c 1 每个IP发送1个ARP请求，-w 50 超时50ms，-q 静默模式
  // 注意：arping需要root权限，如果失败会回退到其他方法
  // 使用高并发，但限制每个请求的超时时间
  const concurrency = 300; // arping很快，可以更高并发
  const chunks: string[][] = [];

  for (let i = 0; i < ips.length; i += concurrency) {
    chunks.push(ips.slice(i, i + concurrency));
  }

  // 并发执行每个批次
  for (const chunk of chunks) {
    const promises = chunk.map((ip) =>
      execAsync(`arping -c 1 -w 50 -q ${ip} 2>&1`, {
        timeout: 100,
      }).catch(() => {
        // 忽略单个IP的失败（可能是权限问题或主机不存在）
      }),
    );
    await Promise.all(promises);
  }
}

/**
 * 使用fping批量ping（快速方法）
 */
async function batchPingWithFping(ips: string[]): Promise<void> {
  try {
    // fping -a 只显示活跃的主机，-q 静默模式，-c 1 每个IP ping一次，-t 100 超时100ms
    const command = `fping -a -q -c 1 -t 100 ${ips.join(" ")} 2>&1`;
    await execAsync(command, {
      timeout: Math.max(3000, ips.length * 0.05), // 动态超时，fping很快
    });
  } catch (error: any) {
    // fping在找到主机时返回非零退出码，这是正常的
    // 只要命令执行了，ARP表就会更新
    if (error.code && error.code !== 1) {
      throw error;
    }
  }
}

/**
 * 快速ping一个IP地址（超时时间很短）
 */
async function quickPing(ip: string, isWindows: boolean): Promise<boolean> {
  try {
    // 大幅减少超时时间：Windows 100ms，Linux 100ms
    const command = isWindows
      ? `ping -n 1 -w 100 ${ip} 2>&1`
      : `ping -c 1 -W 0.1 ${ip} 2>&1`;
    const { stdout } = await execAsync(command, {
      timeout: 300, // 总超时300ms
    });
    return (
      stdout.includes("TTL=") ||
      stdout.includes("TTL =") ||
      stdout.includes("ttl=") ||
      stdout.includes("time=")
    );
  } catch {
    return false;
  }
}

/**
 * 高并发ping扫描IP范围
 */
async function scanIPRange(
  ips: string[],
  concurrency: number = 200,
): Promise<void> {
  const isWindows = process.platform.startsWith("win");

  // Linux/Mac优化：优先使用最快的工具
  if (!isWindows) {
    // 1. 优先尝试arping（最快，但需要root权限）
    try {
      await execAsync("which arping", { timeout: 500 });
      console.log("使用arping批量发送ARP请求（最快）...");
      try {
        await batchArping(ips);
        return;
      } catch {
        // arping需要root权限，如果失败回退到fping
        console.log("arping需要root权限，回退到fping...");
      }
    } catch {
      // arping不可用
    }

    // 2. 尝试使用fping（快速）
    try {
      await execAsync("which fping", { timeout: 500 });
      console.log("使用fping批量ping（快速）...");
      await batchPingWithFping(ips);
      return;
    } catch {
      // fping不可用，回退到普通ping
      console.log("fping不可用，使用标准ping...");
    }
  }

  // 使用高并发ping
  const chunks: string[][] = [];
  const chunkSize = concurrency;

  // 将IP列表分成多个批次
  for (let i = 0; i < ips.length; i += chunkSize) {
    chunks.push(ips.slice(i, i + chunkSize));
  }

  // 并发执行每个批次（不等待，让所有批次同时进行）
  const promises = chunks.map((chunk) =>
    Promise.all(chunk.map((ip) => quickPing(ip, isWindows))),
  );

  // 等待所有批次完成
  await Promise.all(promises);
}

/**
 * 读取系统ARP表
 */
async function readArpTable(): Promise<IArpTable> {
  const isWindows = process.platform.startsWith("win");
  const command = isWindows ? "arp -a" : "arp -an";

  try {
    const { stdout: rawArpData } = await execAsync(command);
    const rows = rawArpData.split("\n");
    const table: IArpTable = [];

    for (const row of rows) {
      if (!row.trim()) continue;
      const parsedRow = isWindows ? parseWindowsRow(row) : parseUnixRow(row);
      if (parsedRow) {
        // 过滤掉无效的MAC地址
        if (
          parsedRow.mac !== "ff:ff:ff:ff:ff:ff" &&
          parsedRow.mac !== "00:00:00:00:00:00"
        ) {
          table.push(parsedRow);
        }
      }
    }

    return table;
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(`读取ARP表失败: ${err.message}`);
    } else {
      throw new Error(`读取ARP表失败: 未知错误`);
    }
  }
}

/**
 * ARP扫描 - 主动扫描局域网设备
 * @param options 扫描选项
 * @param options.activeScan 是否启用主动扫描（默认true）
 * @param options.concurrency 并发ping数量（默认200，已优化）
 * @param options.scanDelay 扫描后等待ARP表更新的延迟（毫秒，默认500，已优化）
 */
export async function arpScan(options?: {
  activeScan?: boolean;
  concurrency?: number;
  scanDelay?: number;
}): Promise<IArpTable> {
  const {
    activeScan = true,
    concurrency = 200, // 默认增加到200并发
    scanDelay = 500, // 减少到500ms，ARP表更新很快
  } = options || {};

  try {
    // 先读取现有的ARP表
    let arpTable = await readArpTable();
    const existingIPs = new Set(arpTable.map((row) => row.ip));

    if (activeScan) {
      // 获取网络接口
      const interfaces = getNetworkInterfaces();

      if (interfaces.length === 0) {
        console.warn("未找到有效的网络接口，仅返回现有ARP表");
        return arpTable;
      }

      console.log(`开始主动扫描 ${interfaces.length} 个网络接口...`);

      // 收集所有需要扫描的IP
      const allIPs: string[] = [];
      for (const iface of interfaces) {
        const ips = generateIPRange(iface.address, iface.netmask);
        // 只扫描不在现有ARP表中的IP
        const newIPs = ips.filter((ip) => !existingIPs.has(ip));
        allIPs.push(...newIPs);
        console.log(
          `接口 ${iface.address}/${iface.cidr}: 扫描 ${newIPs.length} 个新IP`,
        );
      }

      if (allIPs.length > 0) {
        // 执行并发ping扫描
        console.log(`开始ping扫描 ${allIPs.length} 个IP地址...`);
        await scanIPRange(allIPs, concurrency);

        // 等待ARP表更新
        console.log(`等待 ${scanDelay}ms 让ARP表更新...`);
        await new Promise((resolve) => setTimeout(resolve, scanDelay));

        // 再次读取ARP表获取新发现的设备
        const newArpTable = await readArpTable();
        const newDevices = newArpTable.filter(
          (row) => !existingIPs.has(row.ip),
        );

        console.log(`发现 ${newDevices.length} 个新设备`);

        // 合并结果
        arpTable = [...arpTable, ...newDevices];
      }
    }

    // 去重（基于IP和MAC的组合）
    const uniqueMap = new Map<string, IArpTableRow>();
    for (const row of arpTable) {
      const key = `${row.ip}-${row.mac}`;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, row);
      }
    }

    return Array.from(uniqueMap.values());
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(`ARP扫描失败: ${err.message}`);
    } else {
      throw new Error(`ARP扫描失败: 未知错误`);
    }
  }
}
