import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { customAlphabet } from "nanoid/non-secure";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMacAddress(mac: string): string {
  const cleanedMac = mac.replace(/[^a-fA-F0-9]/g, "");
  const upperCaseMac = cleanedMac.toUpperCase();
  const formattedMac = upperCaseMac.match(/.{1,2}/g)?.join(":");
  return formattedMac ?? "";
}

export function getRandomID() {
  return customAlphabet("1234567890abcdef", 10);
}

export const getBaseURL = () => {
  // // Client
  // if (typeof window !== "undefined") {
  //   // This will always be the most accurate
  //   return new URL("/", window.location.origin);
  // }

  // Server and SSG
  if (process.env.NEXT_PUBLIC_URL) {
    return new URL(process.env.NEXT_PUBLIC_URL);
  }
  return new URL(`http://localhost:3000`);
};
