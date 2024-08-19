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
      const timeoutSeconds = (timeout / 1000).toFixed(1); // Convert ms to seconds and ensure one decimal place
      command = `ping -c 1 -W ${timeoutSeconds} ${ipAddress}`;
    }

    exec(command, (error, stdout, stderr) => {
      if (error) {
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

  // Create the Magic Packet: 6 bytes of 0xFF followed by 16 repetitions of the MAC address
  let magicPacket = Buffer.from([0xff, 0xff, 0xff, 0xff, 0xff, 0xff]);
  for (let i = 0; i < 16; i++) {
    magicPacket = Buffer.concat([magicPacket, macBuffer]);
  }

  // Create a UDP socket
  const socket = dgram.createSocket("udp4");

  // Send the Magic Packet to the broadcast address on port 9
  socket.send(
    magicPacket,
    0,
    magicPacket.length,
    port,
    "255.255.255.255",
    (err) => {
      if (err) {
        console.error("Failed to send WOL packet:", err);
      } else {
        console.log("WOL packet sent successfully.");
      }
      // Close the socket after sending the packet
      socket.close();
    },
  );
}
