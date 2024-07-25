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
import { useState } from "react";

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
      }
    ),
  ip: z.string().ip({
    version: "v4",
    message: "Invalid IPv4 address",
  }),
});

type DeviceFormValues = z.infer<typeof deviceFormSchema>;

const defaultValues: Partial<DeviceFormValues> = {};

export function DeviceForm() {
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<DeviceFormValues>({
    resolver: zodResolver(deviceFormSchema),
    defaultValues,
  });

  function onSubmit(data: DeviceFormValues) {
    setIsOpen(false);
    toast({
      title: "You submitted the following values:",
      description: (
        <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
          <code className="text-white">{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
    });
  }

  async function clickHandler() {
    const output = await form.trigger();
    if (form.formState.isValid) {
      console.log(form.getValues());
      onSubmit(form.getValues());
    }
  }

  return (
    <>
      <Button
        onClick={() => {
          toast({
            title: "Scheduled: Catch up",
            description: "Friday, February 10, 2023 at 5:57 PM",
          });
        }}
      >
        <Icons.plus className="mr-2 h-4 w-4" />
        test
      </Button>
      <Credenza open={isOpen} onOpenChange={setIsOpen}>
        <CredenzaTrigger asChild>
          <Button>
            <Icons.plus className="mr-2 h-4 w-4" />
            Add Device
          </Button>
        </CredenzaTrigger>
        <CredenzaContent>
          <CredenzaHeader>
            <CredenzaTitle>Add Device</CredenzaTitle>
          </CredenzaHeader>
          <Form {...form}>
            <div className="space-y-8">
              <CredenzaBody className="space-y-4 pb-4 text-center text-sm sm:pb-0 sm:text-left">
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
              </CredenzaBody>
              <CredenzaFooter>
                <Button onClick={clickHandler}>Submit</Button>
                <CredenzaClose asChild>
                  <Button variant="outline">Close</Button>
                </CredenzaClose>
              </CredenzaFooter>
            </div>
          </Form>
        </CredenzaContent>
      </Credenza>
    </>
  );
}
