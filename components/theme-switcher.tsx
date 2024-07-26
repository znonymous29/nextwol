"use client";

import * as React from "react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icons } from "@/components/icons";
import { useTranslations } from "next-intl";
import { transitionViewIfSupported } from "@/lib/dom";
import { flushSync } from "react-dom";

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const t = useTranslations("Theme");

  const items = [
    {
      value: "light",
      label: t("light"),
    },
    {
      value: "dark",
      label: t("dark"),
    },
    {
      value: "system",
      label: t("system"),
    },
  ];

  const buildThemeTransition = (theme: string) => {
    transitionViewIfSupported(() => {
      flushSync(() => setTheme(theme));
    });
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <Icons.sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Icons.moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">{t("label")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={theme}
          onValueChange={buildThemeTransition}
        >
          {items.map((item) => (
            <DropdownMenuRadioItem key={item.value} value={item.value}>
              {item.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
