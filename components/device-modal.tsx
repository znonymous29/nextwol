"use client";

import { Dispatch, SetStateAction, useEffect } from "react";
import {
  Credenza,
  CredenzaBody,
  CredenzaContent,
  CredenzaDescription,
  CredenzaHeader,
  CredenzaTitle,
} from "@/components/ui/credenza";

import { DeviceForm } from "./device-form";
import { Device } from "@/lib/types";
import { useTranslations } from "next-intl";

interface DeviceModalProps
  extends React.ComponentPropsWithRef<typeof Credenza> {
  type: "create" | "update";
  device?: Device | null;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

export function DeviceModal({
  device,
  type,
  open,
  setOpen,
  ...props
}: DeviceModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }
  }, [open]);
  const t = useTranslations("HomePage");

  return (
    <Credenza open={open} onOpenChange={setOpen} {...props}>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>
            {type === "create" ? t("device.create") : t("device.update")}
          </CredenzaTitle>
          <CredenzaDescription>
            {type === "create"
              ? t("device.createFormDesc")
              : t("device.updateFormDesc")}
          </CredenzaDescription>
        </CredenzaHeader>
        <div className="space-y-8">
          <CredenzaBody className="space-y-4 pb-4 text-center text-sm sm:pb-0 sm:text-left">
            <DeviceForm device={device} type={type} setOpen={setOpen} />
          </CredenzaBody>
        </div>
      </CredenzaContent>
    </Credenza>
  );
}
