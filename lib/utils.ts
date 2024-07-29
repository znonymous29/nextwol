import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMacAddress(mac: string): string {
  const cleanedMac = mac.replace(/[^a-fA-F0-9]/g, "");
  const upperCaseMac = cleanedMac.toUpperCase();
  const formattedMac = upperCaseMac.match(/.{1,2}/g)?.join(":");
  return formattedMac ?? "";
}
