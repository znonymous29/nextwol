import { exec } from "child_process";
import dgram from "dgram";

export async function checkDeviceIsAwake(
  ipAddress: string,
  timeout: number = 1000,
  retries: number = 3
): Promise<boolean> {
  const isWindows = process.platform.startsWith("win");

  try {
    if (isWindows) {
      await pingWindows(ipAddress, timeout, retries);
    } else {
      await pingLinux(ipAddress, timeout, retries);
    }
    return true; // 如果没有抛出错误，设备是醒着的
  } catch (error) {
    console.log(`设备唤醒检查失败: ${error}`);
    return false;
  }
}

function pingWindows(ipAddress: string, timeout: number, retries: number): Promise<void> {
  return new Promise((resolve, reject) => {
    exec(`ping -n ${retries} -w ${timeout} ${ipAddress}`, (error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
}

function pingLinux(ipAddress: string, timeout: number, retries: number): Promise<void> {
  return new Promise((resolve, reject) => {
    exec(`fping -c ${retries} -t ${timeout} ${ipAddress}`, (error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
}

export function sendWolPacket(macAddress: string, port: number = 9) {
  // Convert the MAC address to a binary Buffer
  const macBuffer = Buffer.from(
    macAddress.split(":").map((byte) => parseInt(byte, 16)),
  );

  const wolPacket = Buffer.concat([
    Buffer.from("ffffffffffff", "hex"),
    Buffer.alloc(16 * macBuffer.length, macBuffer),
  ]);

  const socket = dgram.createSocket("udp4");

  socket.bind(() => {
    socket.setBroadcast(true);
    socket.send(wolPacket, port, "255.255.255.255", (err) => {
      if (err) {
        console.error("Failed to send WOL packet:", err);
      } else {
        console.log("WOL packet sent successfully.");
      }
      socket.close();
    });
  });
}