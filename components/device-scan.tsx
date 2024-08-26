import { Dispatch, SetStateAction, useEffect } from "react";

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

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
  useEffect(() => {
    if (!open) {
      return;
    }
  }, [open]);
  const { data: devices, error, isLoading, mutate } = useScanLocalDevices();
  const t = useTranslations("HomePage");

  return (
    <Drawer open={open} onOpenChange={setOpen} {...props}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{t("device.lanScan")}</DrawerTitle>
          <DrawerDescription>{t("device.lanScanDesc")}</DrawerDescription>
        </DrawerHeader>
        <div>
          <Accordion type="single" collapsible className="w-full px-4 pb-10">
            {isLoading ? (
              <div>Scanning...</div>
            ) : devices && devices.length > 0 ? (
              <>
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
              </>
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
