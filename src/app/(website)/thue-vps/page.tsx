import { cache } from "react";
import { defaultSocialImage } from "@/lib/social-image";
import { PageSchema } from "@/components/seo/page-schema";
import type { Metadata } from "next";
import { getAllVpsPrices } from "@/lib/vps-pricing";
import { parseVpsPlans } from "@/lib/vps-plan";
import { lowestOverall } from "@/lib/vps-plan-price";
import { thueVpsSeo } from "@/lib/thue-vps-seo";
import { vpsLines, type VpsPlansByLine } from "@/data/thue-vps";
import { buildVpsFaqs } from "@/data/thue-vps-faq";
import { ThueVpsPage } from "@/components/thue-vps/thue-vps-page";

export const revalidate = 60;

// Title, nội dung và dữ liệu có cấu trúc dùng chung một lần đọc giá.
const loadPlans = cache(async () => {
  const prices = await getAllVpsPrices(vpsLines.map((line) => line.gid));
  return Object.fromEntries(
    vpsLines.map((line) => [line.key, parseVpsPlans(prices[line.gid])]),
  ) as VpsPlansByLine;
});

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = thueVpsSeo(lowestOverall(await loadPlans()));
  return {
    title,
    description,
    alternates: { canonical: "https://interdata.vn/thue-vps/" },
    openGraph: {
      title,
      description,
      url: "https://interdata.vn/thue-vps/",
      siteName: "InterData",
      locale: "vi_VN",
      type: "website",
      images: [defaultSocialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [defaultSocialImage],
    },
  };
}

export default async function Page() {
  const plans = await loadPlans();
  const faqs = buildVpsFaqs(plans);
  return (
    <>
      <ThueVpsPage plans={plans} faqs={faqs} />
      <PageSchema
        path="/thue-vps/"
        metadata={await generateMetadata()}
        faqs={[...faqs.shown, ...faqs.more]}
      />
    </>
  );
}
