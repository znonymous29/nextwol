"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Icons } from "./icons";
import { DeviceStatusDot } from "./device-status-dot";
import { Device } from "@/lib/types";
import { DeviceMore } from "./device-more";
import { useGetDeviceIsOnline, useWakeDevice } from "@/hooks/use-device";
import { Button } from "./ui/button";
import { toast } from "./ui/use-toast";
import { useTranslations } from "next-intl";

export function DeviceCard({ key, device }: { key: string; device: Device }) {
  const { data: isOnline, isLoading } = useGetDeviceIsOnline(device);

  const { trigger: wakeDevice } = useWakeDevice();
  const t = useTranslations("HomePage");
  const triggerWake = () => {
    if (!isOnline) {
      wakeDevice(device);
      toast({
        toastTitle: (
          <div className="flex flex-row items-center">
            <Icons.success className="mr-1 h-5 text-green-400"></Icons.success>
            {t("toast.wakeSuccess")}
          </div>
        ),
        description: t("toast.wakeSuccessDesc"),
      });
    } else {
      toast({
        toastTitle: (
          <div className="flex flex-row items-center">
            {t("toast.wakeAlready")}
          </div>
        ),
        description: t("toast.wakeAlreadyDesc"),
      });
    }
  };

  return (
    <Card key={key}>
      <CardHeader>
        <CardTitle>
          <div className="flex justify-between">
            <div className="flex items-stretch">
              <Icons.device className="h-8 w-8 text-primary"></Icons.device>
              {isLoading ? (
                <Icons.loading className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <DeviceStatusDot isOnline={isOnline} />
              )}
            </div>
            <div className="flex items-center">
              <Button variant="outline" onClick={triggerWake}>
                <Icons.wake className="mr-2 h-4 w-4" />
                {t("device.wakeUp")}
                <span className="sr-only">{t("device.wakeUp")}</span>
              </Button>
              <DeviceMore className="ml-1.5" device={device} />
            </div>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex flex-col items-start">
          <CardTitle className="text-3xl">{device.name}</CardTitle>
          <CardDescription className="h-6">
            {device.description}
          </CardDescription>
        </div>
        <ul className="grid gap-3">
          <li className="flex items-center justify-between">
            <span className="text-muted-foreground">{t("device.ip")}</span>
            <span>{device.ip}</span>
          </li>
          <li className="flex items-center justify-between">
            <span className="text-muted-foreground">{t("device.mac")}</span>
            <span>{device.mac}</span>
          </li>
        </ul>
      </CardContent>
    </Card>
  );
}
