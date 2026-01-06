"use client";

import {
  useVersion,
  formatVersion,
  formatBuildTime,
} from "@/hooks/use-version";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { useTranslations } from "next-intl";
import { UpdateNotification } from "./update-notification";

export function VersionInfo() {
  const { data: versionInfo, isLoading } = useVersion(false);
  const t = useTranslations("Version");

  if (isLoading || !versionInfo) {
    return null;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-muted-foreground"
          >
            {formatVersion(versionInfo.version)}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>{t("versionInfo")}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="flex flex-col items-start gap-1">
            <span className="text-xs text-muted-foreground">
              {t("currentVersion")}
            </span>
            <span className="font-mono">
              {formatVersion(versionInfo.version)}
            </span>
          </DropdownMenuItem>
          {versionInfo.revision && (
            <DropdownMenuItem className="flex flex-col items-start gap-1">
              <span className="text-xs text-muted-foreground">
                {t("revision")}
              </span>
              <span className="font-mono text-xs">
                {versionInfo.revision.substring(0, 7)}
              </span>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem className="flex flex-col items-start gap-1">
            <span className="text-xs text-muted-foreground">
              {t("buildTime")}
            </span>
            <span className="text-xs">
              {formatBuildTime(versionInfo.buildTime)}
            </span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => {
              window.open("https://github.com/znonymous29/nextwol", "_blank");
            }}
            className="cursor-pointer"
          >
            <Icons.link className="mr-2 h-4 w-4" />
            {t("viewSource")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <UpdateNotification />
    </>
  );
}
