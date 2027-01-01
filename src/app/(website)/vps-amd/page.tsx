import { cache } from "react";
import type { Metadata } from "next";
import { PageSchema } from "@/components/seo/page-schema";
import { AmdPage } from "@/components/vps-amd/amd-page";
import { vpsLines, type VpsPlansByLine } from "@/data/thue-vps";
import { defaultSocialImage } from "@/lib/social-image";
import { amdSeo } from "@/lib/vps-amd-seo";
import { parseVpsPlans } from "@/lib/vps-plan";
import { getAllVpsPrices } from "@/lib/vps-pricing";

export const revalidate = 60;

// Title, nội dung và bảng so sánh dùng chung một lần đọc giá.
const loadPlans = cache(async () => {
  const prices = await getAllVpsPrices(vpsLines.map((line) => line.gid));
  return Object.fromEntries(
    vpsLines.map((line) => [line.key, parseVpsPlans(prices[line.gid])]),
  ) as VpsPlansByLine;
});

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = amdSeo((await loadPlans()).amd);
  return {
    title,
    description,
    alternates: { canonical: "https://interdata.vn/vps-amd/" },
    openGraph: {
      title,
      description,
      url: "https://interdata.vn/vps-amd/",
      siteName: "InterData",
      locale: "vi_VN",
      type: "website",
      images: [defaultSocialImage],
    },
  };
}

export default async function Page() {
  return (
    <>
      <AmdPage plans={await loadPlans()} />
      <PageSchema path="/vps-amd/" metadata={await generateMetadata()} />
    </>
  );
}
