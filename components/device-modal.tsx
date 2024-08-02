"use client";

import { useState } from "react";
import {
  Credenza,
  CredenzaBody,
  CredenzaClose,
  CredenzaContent,
  CredenzaFooter,
  CredenzaDescription,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
} from "@/components/ui/credenza";
import { Button } from "./ui/button";
import { Icons } from "./icons";
import { DeviceForm } from "./device-form";

interface DeviceModalProps {
  type: "create" | "update";
}

export function DeviceModal({ type }: DeviceModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <Credenza open={open} onOpenChange={setOpen}>
      <CredenzaTrigger asChild>
        <Button>
          <Icons.plus className="mr-2 h-4 w-4 capitalize" />
          {type} Device
        </Button>
      </CredenzaTrigger>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>Add Device</CredenzaTitle>
          <CredenzaDescription>
            Fill in the form below to {type} a device.
          </CredenzaDescription>
        </CredenzaHeader>
        <div className="space-y-8">
          <CredenzaBody className="space-y-4 pb-4 text-center text-sm sm:pb-0 sm:text-left">
            <DeviceForm type={type} setOpen={setOpen} />
          </CredenzaBody>
        </div>
      </CredenzaContent>
    </Credenza>
  );
}
