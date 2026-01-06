import { Dispatch, SetStateAction, useEffect, useState } from "react";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DrawerNestedRoot,
} from "@/components/ui/drawer";
import { useScanLocalDevices } from "@/hooks/use-device";
import { Button } from "@/components/ui/button";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";

import { DeviceForm } from "./device-form";
import { useTranslations } from "next-intl";
import { Icons } from "./icons";
import { DeviceEmpty } from "./device-empty";

interface DeviceScanDrawerProps {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

export function DeviceScanDrawer({
  open,
  setOpen,
  ...props
}: DeviceScanDrawerProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { data: devices, error, isLoading, mutate } = useScanLocalDevices();
  const t = useTranslations("HomePage");

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      // 强制刷新缓存
      await mutate(
        async () => {
          const resp = await fetch("/api/device/scan?refresh=true");
          if (!resp.ok) {
            throw new Error("刷新失败");
          }
          return resp.json();
        },
        { revalidate: false },
      );
    } catch (error) {
      console.error("刷新扫描失败:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (!open) {
      return;
    }
  }, [open]);

  return (
    <Drawer open={open} onOpenChange={setOpen} {...props}>
      <DrawerContent>
        <DrawerHeader>
          <div className="flex items-center justify-between">
            <div>
              <DrawerTitle>{t("device.lanScan")}</DrawerTitle>
              <DrawerDescription>{t("device.lanScanDesc")}</DrawerDescription>
            </div>
            <Button
              onClick={handleRefresh}
              disabled={isLoading || isRefreshing}
              variant="outline"
              size="sm"
              className="ml-4"
            >
              {isRefreshing || isLoading ? (
                <>
                  <Icons.loader className="mr-2 h-4 w-4 animate-spin" />
                  {t("device.scanning")}
                </>
              ) : (
                <>
                  <Icons.refresh className="mr-2 h-4 w-4" />
                  {t("device.refresh") || "刷新"}
                </>
              )}
            </Button>
          </div>
        </DrawerHeader>
        <div>
          <Accordion type="single" collapsible className="w-full px-4 pb-10">
            {isLoading ? (
              <div className="flex items-center justify-center">
                <svg className="mr-3 h-5 w-5 animate-spin" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span>{t("device.scanning")}...</span>
              </div>
            ) : devices && devices.length > 0 ? (
              <ScrollArea className="h-[500px] pr-4">
                {devices.map((device) => (
                  <AccordionItem key={device.ip} value={device.ip}>
                    <AccordionTrigger>
                      <div className="flex">
                        <Icons.lan className="h-6 w-6"></Icons.lan>
                        <span className="ml-2">
                          IP: {device.ip} | MAC: {device.mac}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <DrawerNestedRoot>
                        <DrawerTrigger className="mb-6 w-full rounded-md bg-gray-900 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600">
                          {t("device.create")}
                        </DrawerTrigger>
                        <DrawerContent>
                          <DrawerHeader>
                            <DrawerTitle>{t("device.create")}</DrawerTitle>
                            <DrawerDescription>
                              {t("device.createFormDesc")}
                            </DrawerDescription>
                          </DrawerHeader>
                          <div className="px-4 pb-4 text-center text-sm sm:pb-0 sm:text-left">
                            <DeviceForm
                              device={device}
                              type="create"
                              setOpen={setOpen}
                            />
                          </div>
                        </DrawerContent>
                      </DrawerNestedRoot>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </ScrollArea>
            ) : (
              <DeviceEmpty
                className="mt-20"
                title={t("device.noFound")}
                desc={t("device.noFoundDesc")}
              />
            )}
          </Accordion>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
