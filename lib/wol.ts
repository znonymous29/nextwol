import { exec } from "child_process";
import dgram from "dgram";
import { promisify } from "util";
import os from "os";

const execAsync = promisify(exec);

/**
 * 检查设备是否已唤醒
 * @param ipAddress 设备IP地址
 * @param timeout 超时时间（毫秒）
 * @param retries 重试次数
 * @returns 设备是否在线
 */
export async function checkDeviceIsAwake(
  ipAddress: string,
  timeout: number = 1000,
  retries: number = 1,
): Promise<boolean> {
  const isWindows = process.platform.startsWith("win");

  try {
    if (isWindows) {
      await pingWindows(ipAddress, timeout, retries);
    } else {
      await pingLinux(ipAddress, timeout, retries);
    }
    return true;
  } catch (error) {
    console.log(`设备唤醒检查失败: ${error}`);
    return false;
  }
}

/**
 * Windows ping命令
 */
async function pingWindows(
  ipAddress: string,
  timeout: number,
  retries: number,
): Promise<void> {
  // Windows ping: -n 次数 -w 超时(毫秒)
  const command = `ping -n ${retries} -w ${timeout} ${ipAddress}`;

  try {
    const { stdout } = await execAsync(command, {
      timeout: timeout * retries + 1000,
    });

    // 检查输出中是否包含成功标志
    if (stdout.includes("TTL=") || stdout.includes("TTL =")) {
      return;
    }
    throw new Error("Ping failed: no response");
  } catch (error: any) {
    if (error.code === "ENOENT") {
      throw new Error("ping command not found");
    }
    throw error;
  }
}

/**
 * Linux ping命令（优先使用fping，回退到标准ping）
 */
async function pingLinux(
  ipAddress: string,
  timeout: number,
  retries: number,
): Promise<void> {
  // 先尝试使用fping（更快）
  try {
    // fping -t 参数单位是毫秒
    const command = `fping -c ${retries} -t ${timeout} ${ipAddress} 2>&1`;
    const { stdout } = await execAsync(command, {
      timeout: timeout * retries + 1000,
    });

    // fping成功时输出包含响应统计
    if (stdout.includes("xmt/rcv")) {
      return;
    }
    throw new Error("fping failed");
  } catch (error: any) {
    // 如果fping不可用，回退到标准ping
    if (error.code === "ENOENT" || error.message.includes("fping")) {
      return pingLinuxStandard(ipAddress, timeout, retries);
    }
    throw error;
  }
}

/**
 * Linux标准ping命令（fallback）
 */
async function pingLinuxStandard(
  ipAddress: string,
  timeout: number,
  retries: number,
): Promise<void> {
  // Linux ping: -c 次数 -W 超时(秒)
  const timeoutSeconds = Math.ceil(timeout / 1000);
  const command = `ping -c ${retries} -W ${timeoutSeconds} ${ipAddress}`;

  try {
    const { stdout } = await execAsync(command, {
      timeout: timeout * retries + 1000,
    });

    // 检查输出中是否包含成功标志
    if (stdout.includes("ttl=") || stdout.includes("time=")) {
      return;
    }
    throw new Error("Ping failed: no response");
  } catch (error: any) {
    if (error.code === "ENOENT") {
      throw new Error("ping command not found");
    }
    throw error;
  }
}

/**
 * 规范化MAC地址格式
 * @param macAddress MAC地址（支持:、-、空格分隔）
 * @returns 规范化后的MAC地址（小写，冒号分隔）
 */
function normalizeMacAddress(macAddress: string): string {
  // 移除所有分隔符并转换为小写
  const cleaned = macAddress
    .replace(/[:-]/g, "")
    .replace(/\s+/g, "")
    .toLowerCase();

  // 验证MAC地址格式（应该是12个十六进制字符）
  if (!/^[0-9a-f]{12}$/i.test(cleaned)) {
    throw new Error(`无效的MAC地址格式: ${macAddress}`);
  }

  // 转换为冒号分隔格式
  return cleaned.match(/.{2}/g)!.join(":");
}

/**
 * 判断IP是否属于虚拟网络（Docker、VMware、VPN等）
 */
function isVirtualNetwork(ip: string): boolean {
  const parts = ip.split(".").map(Number);

  // Docker默认网桥网络: 172.16.0.0/12
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) {
    return true;
  }

  // VirtualBox host-only: 192.168.56.0/24
  if (parts[0] === 192 && parts[1] === 168 && parts[2] === 56) {
    return true;
  }

  // 链路本地地址: 169.254.0.0/16
  if (parts[0] === 169 && parts[1] === 254) {
    return true;
  }

  return false;
}

/**
 * 获取本地网络接口的广播地址（过滤虚拟网络）
 * @returns 广播地址数组
 */
function getBroadcastAddresses(): string[] {
  const addresses: string[] = ["255.255.255.255"]; // 全局广播地址

  try {
    const interfaces = os.networkInterfaces();

    for (const name of Object.keys(interfaces)) {
      const iface = interfaces[name];
      if (!iface) continue;

      for (const addr of iface) {
        // 只处理IPv4地址，跳过虚拟网络
        if (addr.family === "IPv4" && !addr.internal) {
          if (isVirtualNetwork(addr.address)) {
            continue;
          }

          // 计算子网广播地址
          const parts = addr.address.split(".").map(Number);
          const netmaskParts = addr.netmask?.split(".").map(Number) || [
            255, 255, 255, 0,
          ];

          // 计算广播地址
          const broadcastParts = parts.map((part, i) => {
            const mask = netmaskParts[i] || 0;
            return (part & mask) | (~mask & 255);
          });

          const broadcast = broadcastParts.join(".");
          if (
            broadcast !== "255.255.255.255" &&
            !addresses.includes(broadcast)
          ) {
            addresses.push(broadcast);
          }
        }
      }
    }
  } catch (error) {
    console.warn("获取网络接口信息失败，仅使用全局广播地址:", error);
  }

  return addresses;
}

/**
 * 发送WOL魔术包
 * @param macAddress MAC地址
 * @param port WOL端口（默认9，常见端口还有7）
 * @param retries 重试次数
 * @returns Promise<boolean> 是否发送成功
 */
export async function sendWolPacket(
  macAddress: string,
  port: number = 9,
  retries: number = 3,
): Promise<boolean> {
  try {
    // 规范化MAC地址
    const normalizedMac = normalizeMacAddress(macAddress);

    // 将MAC地址转换为字节数组
    const macBytes = normalizedMac.split(":").map((byte) => parseInt(byte, 16));

    // 构建WOL魔术包：6个0xFF字节 + MAC地址重复16次
    const packetSize = 6 + 16 * 6; // 6字节头部 + 16次MAC地址（每次6字节）
    const wolPacketArray = new Uint8Array(packetSize);

    // 填充6个0xFF字节
    for (let i = 0; i < 6; i++) {
      wolPacketArray[i] = 0xff;
    }

    // 重复MAC地址16次
    for (let i = 0; i < 16; i++) {
      for (let j = 0; j < 6; j++) {
        wolPacketArray[6 + i * 6 + j] = macBytes[j];
      }
    }

    const wolPacket = Buffer.from(wolPacketArray);

    // 获取所有广播地址
    const broadcastAddresses = getBroadcastAddresses();

    // 支持多个端口（7和9是常见端口）
    const ports = port === 9 ? [9, 7] : [port];

    let successCount = 0;
    const totalAttempts = broadcastAddresses.length * ports.length * retries;

    // 发送到所有广播地址和端口
    for (const broadcastAddr of broadcastAddresses) {
      for (const targetPort of ports) {
        for (let attempt = 0; attempt < retries; attempt++) {
          const sent = await sendPacket(wolPacket, targetPort, broadcastAddr);
          if (sent) {
            successCount++;
          }

          // 在重试之间添加小延迟
          if (attempt < retries - 1) {
            await new Promise((resolve) => setTimeout(resolve, 100));
          }
        }
      }
    }

    const success = successCount > 0;
    if (success) {
      console.log(
        `WOL包发送成功: ${successCount}/${totalAttempts} 次尝试成功，MAC: ${normalizedMac}`,
      );
    } else {
      console.error(
        `WOL包发送失败: 所有 ${totalAttempts} 次尝试都失败，MAC: ${normalizedMac}`,
      );
    }

    return success;
  } catch (error) {
    console.error("发送WOL包时发生错误:", error);
    return false;
  }
}

/**
 * 发送单个UDP包
 */
function sendPacket(
  packet: Buffer,
  port: number,
  address: string,
): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = dgram.createSocket("udp4");

    socket.on("error", (err) => {
      console.error(`发送WOL包到 ${address}:${port} 失败:`, err);
      socket.close();
      resolve(false);
    });

    socket.bind(() => {
      try {
        socket.setBroadcast(true);
        // 将Buffer转换为Uint8Array以兼容类型检查
        const packetData = new Uint8Array(packet);
        socket.send(packetData, port, address, (err) => {
          socket.close();
          if (err) {
            resolve(false);
          } else {
            resolve(true);
          }
        });
      } catch (error) {
        socket.close();
        resolve(false);
      }
    });
  });
}
