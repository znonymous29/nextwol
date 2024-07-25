import {
  Moon,
  MoveRight,
  SunMedium,
  Languages,
  PlugZap,
  Search,
  Plus,
} from "lucide-react";

export type IconKeys = keyof typeof icons;

type IconsType = {
  [key in IconKeys]: React.ElementType;
};

const icons = {
  sun: SunMedium,
  moon: Moon,
  link: MoveRight,
  languages: Languages,
  logo: PlugZap,
  search: Search,
  plus: Plus,
};

export const Icons: IconsType = icons;
