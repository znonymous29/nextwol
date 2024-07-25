"use client";

import { useState } from "react";
import { Input } from "./ui/input";
import { Icons } from "./icons";

export function Search() {
  const [value, setValue] = useState("");

  return (
    <div className="relative">
      <Icons.search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search devices..."
        className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
      />
    </div>
  );
}
