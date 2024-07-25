import { DeviceForm } from "@/components/device-form";
import { Search } from "@/components/search";
import { useTranslations } from "next-intl";

export default function Home() {
  const t = useTranslations("HomePage");

  return (
    <section className="container px-1 grid items-center gap-6 pb-8 pt-6 md:px-8 md:py-10">
      <header className="flex h-14 items-center gap-4 border-b px-2 lg:h-[60px] lg:px-6">
        <div className="w-full flex-1">
          <Search />
        </div>
        <DeviceForm />
      </header>
    </section>
  );
}
