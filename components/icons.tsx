import {
  Moon,
  MoveRight,
  SunMedium,
  Languages,
  PlugZap,
  Search,
  Plus,
  LoaderCircle,
  Monitor,
  FileSearch,
  CirclePower,
  MoreVertical,
  CircleCheck,
  CircleX,
  Plug,
  SatelliteDish,
  Network,
  Computer,
  Server,
  RefreshCw,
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
  loader: LoaderCircle,
  refresh: RefreshCw,
  device: Computer,
  empty: FileSearch,
  power: CirclePower,
  more: MoreVertical,
  success: CircleCheck,
  error: CircleX,
  wake: SatelliteDish,
  net: Network,
  lan: Server,
};

export const Icons: IconsType = icons;
