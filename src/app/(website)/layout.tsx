import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { FlashSaleBanner } from "@/components/layout/flash-sale-banner";
import { RenderWhenIdle } from "@/components/ui/render-when-idle";
import { StructuredData } from "@/components/seo/structured-data";
import {
  christmasNavigationVisible,
  flashSale1212Visible,
} from "@/data/promotions";
import { buildSiteSchema } from "@/lib/structured-data";

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div id="trang-chu" aria-hidden="true" />
      <Navigation showChristmasDecorations={christmasNavigationVisible} />
      {children}
      <Footer />
      <RenderWhenIdle targets=".footer" />
      {flashSale1212Visible && <FlashSaleBanner />}
      <StructuredData id="site-structured-data" data={buildSiteSchema()} />
    </>
  );
}
