import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "fs";
import { join } from "path";
import { parse, stringify } from "yaml";
import { Device } from "./types";

export const CONF_DIR = join(process.cwd(), "config");

export function checkAndCopyConfig(config: string) {
  if (!existsSync(CONF_DIR)) {
    mkdirSync(CONF_DIR, { recursive: true });
  }
  const configYaml = join(CONF_DIR, config);
  if (!existsSync(configYaml)) {
    if (!existsSync(configYaml)) {
      const configTemplate = join(process.cwd(), "template", config);
      try {
        copyFileSync(configTemplate, configYaml);
        console.info("%s was copied to the config folder", config);
      } catch (err) {
        console.error("error copying config", err);
        throw err;
      }

      return true;
    }
  }

  try {
    parse(readFileSync(configYaml, "utf8"));
    return true;
  } catch (e) {
    return { ...{ e }, config };
  }
}

export function getRawDeviceConfig(): string {
  checkAndCopyConfig("device.yaml");

  const deviceYaml = join(CONF_DIR, "device.yaml");
  return readFileSync(deviceYaml, "utf8");
}

export function getDeviceConfig(): Device[] {
  const rawFileContents = getRawDeviceConfig();
  const devices = parse(rawFileContents).devices ?? [];
  return devices;
}

export function checkDuplicateDeviceName(deviceArr: Device[]) {
  const uniqueNames = new Set();
  for (const device of deviceArr) {
    if (uniqueNames.has(device.name)) {
      return true;
    }
    uniqueNames.add(device.name);
  }
  return false;
}

export function hasDuplicateDeviceName(device: Device, deviceArr: Device[]) {
  return deviceArr.some((d) => d.name === device.name);
}

export function saveDeviceConfig(config: any) {
  const deviceYaml = join(CONF_DIR, "device.yaml");
  const content = stringify(config);

  try {
    writeFileSync(deviceYaml, content);
    console.info("device file was saved to the config folder");
  } catch (err) {
    console.error("error saving device config", err);
    throw err;
  }

  return true;
}
