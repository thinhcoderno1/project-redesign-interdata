import type { Metadata } from "next";
import { connection } from "next/server";
import { cache } from "react";
import {
  BlackFridayCampaign,
  getBlackFridayMetadata,
} from "@/components/black-friday/black-friday-campaign";
import { HomePage } from "@/components/home/home-page";
import { PageSchema } from "@/components/seo/page-schema";
import { isHomepageCampaignActive } from "@/data/page-availability";

export const revalidate = 300;

const homepageMetadata: Metadata = {
  alternates: { canonical: "https://interdata.vn/" },
  title: "InterData - VPS, Cloud Server, Domain & Giải Pháp Hạ Tầng",
  description:
    "Tìm hiểu dịch vụ VPS, Cloud Server, thuê máy chủ, chỗ đặt máy chủ và các giải pháp Proxmox, Kubernetes, S3 Storage của InterData.",
};

const getHomepageCampaignState = cache(async () => {
  await connection();
  return isHomepageCampaignActive(Date.now());
});

function getHomepageMetadata(campaignActive: boolean): Metadata {
  return campaignActive
    ? { ...homepageMetadata, openGraph: getBlackFridayMetadata("/").openGraph }
    : homepageMetadata;
}

export async function generateMetadata(): Promise<Metadata> {
  return getHomepageMetadata(await getHomepageCampaignState());
}

export default async function Homepage() {
  const campaignActive = await getHomepageCampaignState();

  return (
    <>
      {campaignActive ? <BlackFridayCampaign onHomepage /> : <HomePage />}
      <PageSchema path="/" metadata={getHomepageMetadata(campaignActive)} />
    </>
  );
}
