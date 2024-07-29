"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Icons } from "./icons";
import { DeviceStatusDot } from "./device-status-dot";
import { Device } from "@/lib/types";

export function DeviceCard({ device }: { device: Device }) {
  function toggleSwitch(value: boolean) {
    console.log(value);
  }
  return (
    <Card className="w-[380px]">
      <CardHeader>
        <CardTitle>
          <div className="flex justify-between">
            <div className="flex items-stretch">
              <Icons.device className="text-primary h-8 w-8"></Icons.device>
              <DeviceStatusDot isOnline={device.isOnline} />
            </div>
            <Switch checked={device.isOnline} onCheckedChange={toggleSwitch} />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex flex-col  items-start ">
          <CardTitle className="text-3xl">{device.name}</CardTitle>
          <CardDescription className="h-6">
            {device.description}
          </CardDescription>
        </div>
        <ul className="grid gap-3">
          <li className="flex items-center justify-between">
            <span className="text-muted-foreground">Mac Address</span>
            <span>{device.mac}</span>
          </li>
          <li className="flex items-center justify-between">
            <span className="text-muted-foreground">IP Address</span>
            <span>{device.ip}</span>
          </li>
        </ul>
      </CardContent>
    </Card>
  );
}
