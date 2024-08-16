"use client";

import { Device } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "./ui/button";
import { Icons } from "./icons";
import { cn } from "@/lib/utils";
import { useDeleteDevice } from "@/hooks/use-device";
import { toast } from "./ui/use-toast";
import { DeviceModal } from "./device-modal";
import { useState } from "react";
import { useTranslations } from "next-intl";

export function DeviceMore({
  className,
  device,
}: {
  className: string;
  device: Device;
}) {
  const t = useTranslations("HomePage");

  const { trigger: deleteDevice } = useDeleteDevice({
    onSuccess: () => {
      toast({
        toastTitle: (
          <div className="flex flex-row items-center">
            <Icons.success className="mr-1 h-5 text-green-400"></Icons.success>
            {t("toast.deleteSuccess")}
          </div>
        ),
        description: t("toast.deleteSuccessDesc"),
      });
    },
    onError: (err: Error) => {
      toast({
        toastTitle: (
          <div className="flex flex-row items-center">
            <Icons.error className="mr-1 h-5 text-red-500"></Icons.error>
            {t("toast.deleteError")}
          </div>
        ),
        description: JSON.stringify(err, null, 2),
        variant: "destructive",
      });
    },
  });

  const handleDelete = () => {
    deleteDevice(device);
  };

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  return (
    <>
      <DeviceModal
        open={showEditModal}
        key={device.name}
        device={device}
        type="update"
        setOpen={setShowEditModal}
      />
      <AlertDialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("device.deleteConfirmTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("device.deleteConfirmDesc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className={buttonVariants({ variant: "destructive" })}
            >
              {t("delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            className={cn(className, "h-7 w-7 rounded-full")}
          >
            <Icons.more className="h-4" />
            <span className="sr-only">{t("more")}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setShowEditModal(true)}>
            {t("edit")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setShowDeleteModal(true)}>
            {t("delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
