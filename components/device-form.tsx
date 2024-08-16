"use client";

import { Button } from "./ui/button";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { Icons } from "./icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "./ui/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import { Dispatch, SetStateAction } from "react";
import { useCreateDevice, useEditDevice } from "@/hooks/use-device";
import { Device } from "@/lib/types";
import { useTranslations } from "next-intl";

const deviceFormSchema = z.object({
  name: z
    .string()
    .min(1, {
      message: "Name is required",
    })
    .max(30, {
      message: "Name limit is 30 characters",
    }),
  mac: z
    .string()
    .regex(
      RegExp("((([a-f0-9]{2}:){5})|(([a-f0-9]{2}-){5}))[a-f0-9]{2}", "gi"),
      {
        message: "Invalid MAC address",
      },
    ),
  ip: z.string().ip({
    version: "v4",
    message: "Invalid IPv4 address",
  }),
  description: z.string().optional(),
});

type DeviceFormValues = z.infer<typeof deviceFormSchema>;

interface DeviceFormProps {
  device?: Device | null;
  type: "create" | "update";
  setOpen: Dispatch<SetStateAction<boolean>>;
}

export function DeviceForm({
  device,
  type = "create",
  setOpen,
}: DeviceFormProps) {
  const defaultValues: Partial<DeviceFormValues> = device
    ? device
    : { description: undefined };
  const t = useTranslations("HomePage");

  const {
    trigger: createDevice,
    error,
    isMutating: createDeviceLoading,
  } = useCreateDevice({
    onSuccess: () => {
      toast({
        toastTitle: (
          <div className="flex flex-row items-center">
            <Icons.success className="mr-1 h-5 text-green-400"></Icons.success>
            {t("toast.createSuccess")}
          </div>
        ),
        description: t("toast.createSuccessDesc"),
      });
      setOpen(false);
    },
    onError: (err: Error) => {
      toast({
        toastTitle: (
          <div className="flex flex-row items-center">
            <Icons.error className="mr-1 h-5 text-red-500"></Icons.error>
            {t("toast.createError")}
          </div>
        ),
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const { trigger: updateDevice, isMutating: updateDeviceLoading } =
    useEditDevice({
      onSuccess: () => {
        toast({
          toastTitle: (
            <div className="flex flex-row items-center">
              <Icons.success className="mr-1 h-5 text-green-400"></Icons.success>
              {t("toast.updateSuccess")}
            </div>
          ),
          description: t("toast.updateSuccessDesc"),
        });
        setOpen(false);
      },
      onError: (err: Error) => {
        toast({
          toastTitle: (
            <div className="flex flex-row items-center">
              <Icons.error className="mr-1 h-5 text-red-500"></Icons.error>
              {t("toast.updateError")}
            </div>
          ),
          description: JSON.stringify(err, null, 2),
          variant: "destructive",
        });
      },
    });

  const loading = createDeviceLoading || updateDeviceLoading;
  const form = useForm<DeviceFormValues>({
    resolver: zodResolver(deviceFormSchema),
    defaultValues,
  });

  function onSubmit() {
    if (type === "create") {
      const data = form.getValues();
      createDevice(data);
    }
    if (type === "update" && device) {
      const data = form.getValues();
      updateDevice(data);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {t("device.name")}({t("device.non-editable")})
              </FormLabel>
              <FormControl>
                <Input
                  disabled={type !== "create"}
                  placeholder={t("device.namePlaceholder")}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="ip"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("device.ip")}</FormLabel>
              <FormControl>
                <Input placeholder="192.168.0.1" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="mac"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("device.mac")}</FormLabel>
              <FormControl>
                <Input placeholder="AA:BB:CC:DD:EE:FF" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {t("device.description")}({t("device.optional")})
              </FormLabel>
              <FormControl>
                <Input placeholder={t("device.description")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button disabled={loading} type="submit" className="w-full md:w-28">
          {loading ? (
            <>
              <Icons.loading className="mr-2 h-4 w-4 animate-spin" />
              {t("wait")}
            </>
          ) : type === "create" ? (
            t("submit")
          ) : (
            t("update")
          )}
        </Button>
      </form>
    </Form>
  );
}
