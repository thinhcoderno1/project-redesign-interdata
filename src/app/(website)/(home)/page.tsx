import type { Metadata } from "next";
import { connection } from "next/server";
import { cache } from "react";
import {
  BlackFridayCampaign,
  getBlackFridayMetadata,
} from "@/components/black-friday/black-friday-campaign";
import { ChristmasMinigamePopup } from "@/components/home/christmas-minigame-popup";
import { HomePage } from "@/components/home/home-page";
import { PageSchema } from "@/components/seo/page-schema";
import { isHomepageCampaignActive } from "@/data/page-availability";
import { christmasMinigameEndsAt } from "@/data/promotions";

export const revalidate = 300;

const homepageMetadata: Metadata = {
  alternates: { canonical: "https://interdata.vn/" },
  title: "InterData - VPS, Cloud Server, Domain & Giải Pháp Hạ Tầng",
  description:
    "Tìm hiểu dịch vụ VPS, Cloud Server, thuê máy chủ, chỗ đặt máy chủ và các giải pháp Proxmox, Kubernetes, S3 Storage của InterData.",
};

const getHomepageCampaignState = cache(async () => {
  await connection();
  const now = Date.now();
  return {
    blackFridayActive: isHomepageCampaignActive(now),
    christmasMinigameActive: now < christmasMinigameEndsAt,
  };
});

function getHomepageMetadata(campaignActive: boolean): Metadata {
  return campaignActive
    ? { ...homepageMetadata, openGraph: getBlackFridayMetadata("/").openGraph }
    : homepageMetadata;
}

export async function generateMetadata(): Promise<Metadata> {
  const { blackFridayActive } = await getHomepageCampaignState();
  return getHomepageMetadata(blackFridayActive);
}

export default async function Homepage() {
  const { blackFridayActive, christmasMinigameActive } =
    await getHomepageCampaignState();

  return (
    <>
      {blackFridayActive ? <BlackFridayCampaign onHomepage /> : <HomePage />}
      {!blackFridayActive && christmasMinigameActive && (
        <ChristmasMinigamePopup />
      )}
      <PageSchema path="/" metadata={getHomepageMetadata(blackFridayActive)} />
    </>
  );
}
