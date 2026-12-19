import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { HomeMain } from "@/components/home/home-main";
import { ScanProvider } from "@/components/scan/scan-context";

export default function HomePage() {
  return (
    <ScanProvider>
      <SiteHeader />
      <main className="flex-1">
        <HomeMain />
      </main>
      <SiteFooter />
    </ScanProvider>
  );
}
