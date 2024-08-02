import { exec } from "child_process";
import * as os from "os";

export async function CheckDeviceIsAwake(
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
