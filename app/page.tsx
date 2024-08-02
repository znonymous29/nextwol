import Home from "@/components/Home";
import { DeviceList } from "@/components/device-list";
import { DeviceModal } from "@/components/device-modal";
import { Search } from "@/components/search";
import { useDevice } from "@/hooks/use-device";
import { getDeviceConfig } from "@/lib/config";
import { Device } from "@/lib/types";
import { getBaseURL } from "@/lib/utils";
import { Metadata } from "next";
import { useTranslations } from "next-intl";
import useSWR from "swr";

export const metadata: Metadata = {
  title: "NextWOL",
  description: "A simple Wake-on-LAN utility build with Next.js",
};

export default async function Page() {
  // const t = await useTranslations("HomePage");
  return <Home />;
}
