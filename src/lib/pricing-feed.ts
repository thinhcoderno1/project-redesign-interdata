import "server-only";
import type { VpsProduct } from "@/data/vps-pricing";

type PricingFeedProduct = VpsProduct & {
  stockcontrol?: boolean | string;
  stocklevel?: number | string;
  quantity_available?: number | string | null;
};

type PricingSnapshot = {
  date: string;
  products: PricingFeedProduct[];
};

export async function fetchPricingFeed(
  url: string,
  {
    revalidate = 60,
    headers,
  }: { revalidate?: number; headers?: HeadersInit } = {},
): Promise<{
  products: PricingFeedProduct[];
  source: { priceSnapshotDate?: string };
}> {
  try {
    const response = await fetch(url, {
      next: { revalidate },
      signal: AbortSignal.timeout(15000),
      headers,
    });
    if (!response.ok) throw new Error(`Pricing HTTP ${response.status}`);

    const data = await response.json();
    if (data?.success !== true || !Array.isArray(data.products))
      throw new Error("Pricing feed unavailable");

    return { products: data.products, source: {} };
  } catch (error) {
    const { default: snapshots } = await import("./pricing-snapshot.json");
    // Keep the exact query, since module and non-module feeds can list different plans.
    const snapshot = (snapshots as Record<string, PricingSnapshot | undefined>)[
      new URL(url).search
    ];
    if (!snapshot) throw error;

    return {
      products: snapshot.products,
      source: { priceSnapshotDate: snapshot.date },
    };
  }
}
