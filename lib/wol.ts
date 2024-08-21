import { exec } from "child_process";
import * as os from "os";
import dgram from "dgram";

export async function checkDeviceIsAwake(
  ipAddress: string,
  timeout: number = 300,
): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const platform = os.platform();
    let command = "";

    if (platform === "win32") {
      // Windows ping command
      command = `ping -n 1 -w ${timeout} ${ipAddress}`;
    } else {
      // Linux/Mac ping command
      const timeoutSeconds = parseFloat((timeout / 1000).toFixed(1)); // Convert ms to seconds and ensure one decimal place
      command = `ping -c 1 -W ${timeoutSeconds} ${ipAddress}`;
    }

    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.log(`stdout: ${stdout}`);
        console.error(`stderr: ${stderr}`);
        if (error.code === 1) {
          // Ping failed, host is not awake
          resolve(false);
        } else {
          // Other error
          reject(`Ping command error: ${error.message}`);
        }
      } else {
        // Ping succeeded, host is awake
        resolve(true);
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
      // Close the socket after sending the packet
      socket.close();
    });
  });
}
