import type { Metadata } from "next";
import { connection } from "next/server";
import { HomepageCampaignExpiry } from "@/components/home/homepage-campaign-expiry";
import { blackFriday2026Banner } from "@/data/promotions";
import { siteIdentity } from "@/data/site-identity";
import {
  getAmdBestPlansCatalog,
  getBestPlansCatalog,
} from "@/lib/black-friday-best-plans";
import { getBlackFridayCoupons } from "@/lib/black-friday-coupons";
import { BlackFridayPage } from "./black-friday-page";
import { InfoSection } from "./info-section";

export function getBlackFridayMetadata(path: "/" | "/blackfriday/"): Metadata {
  const url = `${siteIdentity.origin}${path}`;
  const title = `${blackFriday2026Banner.title} – Ưu đãi VPS & Cloud Server InterData`;
  const description =
    "Khám phá các gói VPS AMD, VPS Platinum, mã giảm giá VPS và Cloud Server cùng ưu đãi gia hạn của InterData.";

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      locale: "vi_VN",
      type: "website",
      images: [
        {
          url: "/images/black-friday/og-image.png",
          width: 1733,
          height: 908,
          alt: title,
        },
      ],
    },
  };
}

async function getCampaignData() {
  await connection();
  const [amdBestPlans, bestPlans] = await Promise.all([
    getAmdBestPlansCatalog(),
    getBestPlansCatalog(),
  ]);
  return {
    amdBestPlans,
    bestPlans,
    coupons: getBlackFridayCoupons(),
    serverNow: Date.now(),
  };
}

export async function BlackFridayCampaign({
  onHomepage = false,
}: { onHomepage?: boolean } = {}) {
  const { serverNow, ...plansAndCoupons } = await getCampaignData();

  return (
    <>
      {onHomepage && <HomepageCampaignExpiry serverNow={serverNow} />}
      <BlackFridayPage {...plansAndCoupons}>
        <InfoSection />
      </BlackFridayPage>
    </>
  );
}
