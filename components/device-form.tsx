"use client";

import {
  Credenza,
  CredenzaBody,
  CredenzaClose,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
} from "@/components/ui/credenza";
import { Button } from "./ui/button";

import { set, z } from "zod";
import { useForm } from "react-hook-form";
import { Icons } from "./icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "./ui/use-toast";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import { Dispatch, SetStateAction, useState } from "react";
import { useSaveDevice } from "@/hooks/use-device";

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
  type: "create" | "update";
  setOpen?: Dispatch<SetStateAction<boolean>>;
}

export function DeviceForm({ type = "create", setOpen }: DeviceFormProps) {
  const defaultValues: Partial<DeviceFormValues> = {};

  const [isLoading, setIsLoading] = useState(false);

  const { trigger, isMutating } = useSaveDevice({
    onSuccess: () => {
      toast({
        title: "Device saved successfully",
        description: "The device has been saved successfully",
      });
      setOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error saving device",
        description: error.message,
        status: "error",
      });
    },
  });

  const form = useForm<DeviceFormValues>({
    resolver: zodResolver(deviceFormSchema),
    defaultValues,
  });

  function onSubmit(data: DeviceFormValues) {
    setIsLoading(true);
    // TODO: Submit data to the
    if (type === "create") {
      const res = fetch(`/api/device/${data.name}`, {
        method: "POST",
        body: JSON.stringify(data),
      });
    }
    toast({
      title: "You submitted the following values:",
      description: (
        <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
          <code className="text-white">{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
    });
    setIsLoading(false);
  }

  async function clickHandler() {
    await form.trigger();
    if (form.formState.isValid) {
      console.log(form.getValues());
      onSubmit(form.getValues());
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
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Your name" {...field} />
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
              <FormLabel>MAC Address</FormLabel>
              <FormControl>
                <Input placeholder="AA:BB:CC:DD:EE:FF" {...field} />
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
              <FormLabel>IP Address</FormLabel>
              <FormControl>
                <Input placeholder="192.168.0.1" {...field} />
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
              <FormLabel>Description(Optional)</FormLabel>
              <FormControl>
                <Input placeholder="Description" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button disabled={isLoading} type="submit" className="w-full md:w-28">
          {isLoading ? (
            <>
              <Icons.loading className="mr-2 h-4 w-4 animate-spin" />
              Please wait
            </>
          ) : type === "create" ? (
            "Submit"
          ) : (
            "Update"
          )}
        </Button>
      </form>
    </Form>
  );
}
