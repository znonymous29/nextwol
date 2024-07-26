import {
  Moon,
  MoveRight,
  SunMedium,
  Languages,
  PlugZap,
  Search,
  Plus,
  LoaderCircle,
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
  loading: LoaderCircle,
};

export const Icons: IconsType = icons;
