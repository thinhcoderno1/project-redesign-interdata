import "server-only";
import type { VpsProduct } from "@/data/vps-pricing";

export type PricingFeedProduct = VpsProduct & {
  stockcontrol?: boolean | string;
  stocklevel?: number | string;
  quantity_available?: number | string | null;
};

export async function fetchPricingFeed(
  url: string,
  {
    revalidate = 60,
    headers,
  }: { revalidate?: number; headers?: HeadersInit } = {},
): Promise<PricingFeedProduct[]> {
  const response = await fetch(url, {
    next: { revalidate },
    signal: AbortSignal.timeout(15000),
    headers,
  });
  if (!response.ok) throw new Error(`Pricing HTTP ${response.status}`);

  const data = await response.json();
  if (data?.success !== true || !Array.isArray(data.products))
    throw new Error("Pricing feed unavailable");

  return data.products;
}
