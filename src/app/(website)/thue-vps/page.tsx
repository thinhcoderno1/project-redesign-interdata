import { defaultSocialImage } from "@/lib/social-image";
import { withPageSchema } from "@/components/seo/page-schema";
import type { Metadata } from "next";
import content from "@/data/vps-content.json";
import { getAllVpsPrices } from "@/lib/vps-pricing";
import { parseVpsPlans } from "@/lib/vps-plan";
import { vpsLines, type VpsPlansByLine } from "@/data/thue-vps";
import { ThueVpsPage } from "@/components/thue-vps/thue-vps-page";

export const revalidate = 60;
export const metadata: Metadata = {
  title: content.metadata.title,
  description: content.metadata.description,
  alternates: { canonical: "https://interdata.vn/thue-vps/" },
  openGraph: {
    title: content.metadata.title,
    description: content.metadata.description,
    url: "https://interdata.vn/thue-vps/",
    siteName: "InterData",
    locale: "vi_VN",
    type: "website",
    images: [defaultSocialImage],
  },
};

async function Page() {
  const prices = await getAllVpsPrices(vpsLines.map((line) => line.gid));
  const plans = Object.fromEntries(
    vpsLines.map((line) => [line.key, parseVpsPlans(prices[line.gid])]),
  ) as VpsPlansByLine;
  return <ThueVpsPage plans={plans} />;
}

export default withPageSchema(Page, { path: "/thue-vps/", metadata });
