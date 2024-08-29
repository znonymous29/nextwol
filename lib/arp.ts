import { exec } from "child_process";
import { isIP } from "net";
import { promisify } from "util";

const execAsync = promisify(exec);


export interface IArpTableRow {
  ip: string;
  mac: string;
  type: "static" | "dynamic" | "unknown";
}

export type IArpTable = IArpTableRow[];

function parseWindowsRow(row: string): IArpTableRow | null {
  const [ip, mac, type] = row.trim().split(/\s+/);
  return isValidRow(ip, mac) ? { ip, mac: normalize(mac), type } as IArpTableRow : null;
}

function parseUnixRow(row: string): IArpTableRow | null {
  const match = /.*\((.*?)\) \w+ (.{0,17}) (?:\[ether]|on)/g.exec(row);
  if (match?.length === 3) {
    const [, ip, mac] = match;
    return isValidRow(ip, mac) ? { ip, mac: fixMAC(mac), type: "unknown" } : null;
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

export async function arpScan(): Promise<IArpTable> {
  const isWindows = process.platform.startsWith("win");
  const command = isWindows ? "arp -a" : "arp -an";

  try {
    const { stdout: rawArpData } = await execAsync(command);
    const rows = rawArpData.split("\n");
    return rows.reduce<IArpTable>((table, row) => {
      const parsedRow = isWindows ? parseWindowsRow(row) : parseUnixRow(row);
      if (parsedRow) {
        table.push(parsedRow);
      }
      return table;
    }, []);
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(`ARP扫描失败: ${err.message}`);
    } else {
      throw new Error(`ARP扫描失败: 未知错误`);
    }
  }
}
