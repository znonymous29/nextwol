import { exec } from "child_process";
import { isIP } from "net";

export interface IArpTableRow {
  ip: string;
  mac: string;
  type: "static" | "dynamic" | "unknown";
}

export type IArpTable = IArpTableRow[];

const normalize = (mac: string): string => mac.replace(/-/g, ":").toLowerCase();

const fixMAC = (mac: string): string =>
  normalize(mac)
    .split(":")
    .map((part) => (part.length === 1 ? "0" + part : part))
    .join(":");

const isMAC = (mac: string): boolean =>
  /^([0-9A-F]{2}[:-]){5}([0-9A-F]{2})$/i.test(mac);

export function arpScan(): Promise<IArpTable> {
  return new Promise((resolve, reject) => {
    const isWindows = process.platform.substring(0, 3) === "win";
    const command = isWindows ? "arp -a" : "arp -an";

    exec(command, (err, rawArpData) => {
      if (err) {
        reject(err);
        return;
      }

      const rows = rawArpData.split("\n");

      const table: IArpTable = [];

      for (const row of rows) {
        let ip: string;
        let mac: string;
        let type: IArpTableRow["type"];

        if (isWindows) {
          [ip, mac, type] = row.trim().replace(/\s+/g, " ").split(" ") as [
            string,
            string,
            IArpTableRow["type"],
          ];
        } else {
          // Parse the rows as they are returned on unix (Mac or Linux) systems
          const match = /.*\((.*?)\) \w+ (.{0,17}) (?:\[ether]|on)/g.exec(row);
          if (match && match.length === 3) {
            ip = match[1];
            mac = fixMAC(match[2]);
            type = "unknown";
          } else {
            continue;
          }
        }

        /*
          If `ip` isn't a valid IP address or `mac` isn't
          a valid MAC address then this is a header
          row (e.g. "Interface: 192.168.137.1 --- 0x2")
          so we can just ignore it.
        */
        if (!isIP(ip) || !isMAC(mac)) continue;

        table.push({
          ip,
          mac: normalize(mac),
          type,
        });
      }

      resolve(table);
    });
  });
}
