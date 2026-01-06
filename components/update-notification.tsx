"use client";

import { useEffect, useState } from "react";
import { useVersion, formatVersion } from "@/hooks/use-version";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useTranslations } from "next-intl";

export function UpdateNotification() {
  const { data: versionInfo } = useVersion(true);
  const [showDialog, setShowDialog] = useState(false);
  const [dismissedVersion, setDismissedVersion] = useState<string | null>(null);
  const t = useTranslations("Version");

  useEffect(() => {
    // 检查是否有更新且未忽略
    if (
      versionInfo?.hasUpdate &&
      versionInfo.latestVersion &&
      dismissedVersion !== versionInfo.latestVersion
    ) {
      // 检查是否已经显示过这个版本的提示
      const lastShown = localStorage.getItem(
        `update-notification-${versionInfo.latestVersion}`,
      );
      if (!lastShown) {
        setShowDialog(true);
      }
    }
  }, [versionInfo, dismissedVersion]);

  const handleDismiss = () => {
    if (versionInfo?.latestVersion) {
      setDismissedVersion(versionInfo.latestVersion);
      localStorage.setItem(
        `update-notification-${versionInfo.latestVersion}`,
        Date.now().toString(),
      );
    }
    setShowDialog(false);
  };

  const handleUpdate = () => {
    if (versionInfo?.updateUrl) {
      window.open(versionInfo.updateUrl, "_blank");
    }
    handleDismiss();
  };

  if (!versionInfo?.hasUpdate || !showDialog) {
    return null;
  }

  return (
    <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("updateAvailable")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("updateMessage", {
              current: formatVersion(versionInfo.version),
              latest: formatVersion(versionInfo.latestVersion || ""),
            })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleDismiss}>
            {t("later")}
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleUpdate}>
            {t("updateNow")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

