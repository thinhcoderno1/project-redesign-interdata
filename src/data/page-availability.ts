import { cyberMondayEndsAt } from "./promotions";

// Keep the tools page unavailable until the user explicitly approves publishing it.
// This flag controls the route, navigation and sitemap together.
export const toolsPageApproved: boolean = false;

// Set to null to return to the standard homepage ahead of the scheduled cutoff.
export const homepageCampaignPath: "/blackfriday/" | null = "/blackfriday/";

export function isHomepageCampaignActive(now: number) {
  return homepageCampaignPath !== null && now < cyberMondayEndsAt;
}
