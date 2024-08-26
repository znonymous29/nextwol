"use client";

import { DeviceModal } from "./device-modal";
import { DeviceSkeleton } from "./device-skeleton";
import { DeviceEmpty } from "./device-empty";
import { useHash } from "@/hooks/use-hash";
import { useEffect, useMemo, useState } from "react";
import { DeviceCard } from "./device-card";
import { Button } from "./ui/button";
import { Icons } from "./icons";
import { useGetDevice } from "@/hooks/use-device";
import { Input } from "./ui/input";
import { useTranslations } from "next-intl";
import { DeviceScanDrawer } from "./device-scan";

export default function Home() {
  const { data: devices, error, isLoading, mutate } = useGetDevice();
  const { data: hashData } = useHash();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showScanDrawer, setShowScanDrawer] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const t = useTranslations("HomePage");

  useEffect(() => {
    if (hashData) {
      if (typeof window !== "undefined") {
        const previousHash = localStorage.getItem("hash");

        if (!previousHash) {
          localStorage.setItem("hash", hashData.hash);
        }
        if (previousHash && previousHash !== hashData.hash) {
          console.log("hash changed:", hashData.hash);
          localStorage.setItem("hash", hashData.hash);
          mutate();
        }
      }
    }
  }, [hashData, mutate]);

  const filteredDevices = useMemo(
    () =>
      devices &&
      devices.filter(
        (device) =>
          device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          device.ip.includes(searchTerm.toLowerCase()) ||
          device.mac.includes(searchTerm.toLowerCase()),
      ),
    [devices, searchTerm],
  );

  return (
    <section className="container grid items-center gap-2 px-1 pb-6 pt-4 md:gap-6 md:px-8 md:py-8">
      <header className="flex h-14 items-center gap-4 border-b px-2 lg:h-[60px] lg:px-6">
        <div className="w-full flex-1">
          <div className="relative">
            <Icons.search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t("search")}
              className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
            />
          </div>
        </div>
        <Button onClick={() => setShowScanDrawer(true)}>
          <Icons.net className="h-4 w-4 capitalize sm:mr-2" />
          <span className="hidden sm:block">{t("device.lanScan")}</span>
          <span className="sr-only">{t("device.lanScan")}</span>
        </Button>
        <Button onClick={() => setShowCreateModal(true)}>
          <Icons.plus className="h-4 w-4 capitalize sm:mr-2" />
          <span className="hidden sm:block">{t("device.create")}</span>
          <span className="sr-only">{t("device.create")}</span>
        </Button>
        <DeviceModal
          open={showCreateModal}
          setOpen={setShowCreateModal}
          type="create"
        />
        <DeviceScanDrawer open={showScanDrawer} setOpen={setShowScanDrawer} />
      </header>
      {isLoading ? (
        <DeviceSkeleton />
      ) : filteredDevices && filteredDevices?.length > 0 ? (
        <div className="grid flex-1 grid-cols-1 items-center justify-center gap-3 p-3 sm:px-6 sm:py-0 md:grid-cols-2 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          {filteredDevices.map((device) => (
            <DeviceCard key={device.name} device={device} />
          ))}
        </div>
      ) : (
        <DeviceEmpty
          title={t("device.noData")}
          desc={t("device.noDataDesc")}
          className="mt-20"
        />
      )}
    </section>
  );
}
