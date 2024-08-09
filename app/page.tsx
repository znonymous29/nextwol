import Home from "@/components/Home";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "NextWOL",
  description: "A simple Wake-on-LAN utility build with Next.js",
};

export default async function Page() {
  // const t = await useTranslations("HomePage");
  return <Home />;
}
