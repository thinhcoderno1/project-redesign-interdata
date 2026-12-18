import { withPageSchema } from "@/components/seo/page-schema";
import type { Metadata } from "next";
import { connection } from "next/server";
import { CanhMePage } from "@/components/canh-me/canh-me-page";
import {
  blackFridayPlatinumDeal,
  canhMeAmdGid,
  visibleDeals,
} from "@/components/canh-me/data";
import { fetchAllGroupPricing } from "@/lib/canh-me-pricing-feed";
import {
  createAmdReferencePriceLookup,
  getBlackFridayProducts,
} from "@/lib/black-friday-pricing";
import { getAmdProducts } from "@/lib/vps-amd-pricing";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Canh Me - Khuyến Mãi, Siêu Ưu Đãi VPS & Cloud Server",
  description:
    "Canh Me tổng hợp các chương trình khuyến mãi VPS, Cloud Server và Dedicated Server của InterData. So sánh cấu hình, bảng giá và chu kỳ thanh toán.",
  alternates: { canonical: "https://interdata.vn/canhme/" },
  openGraph: {
    images: [
      {
        url: "/images/canh-me/vps-amd-gen2-hyper-speed.jpg",
        width: 1200,
        height: 627,
        type: "image/jpeg",
        alt: "VPS AMD Gen 2 Hyper Speed của InterData",
      },
    ],
    title: "Canh Me - Khuyến Mãi, Siêu Ưu Đãi VPS & Cloud Server",
    url: "https://interdata.vn/canhme/",
    locale: "vi_VN",
    type: "website",
  },
};

async function Page() {
  await connection();

  const platinumGid = blackFridayPlatinumDeal.gid;
  const groupIds = visibleDeals.map(({ gid }) => gid);
  const showPlatinum = groupIds.includes(platinumGid);
  const showAmd = groupIds.includes(canhMeAmdGid);
  const [pricingByGid, platinumProducts, amdReferencePlans] = await Promise.all(
    [
      fetchAllGroupPricing(groupIds.filter((gid) => gid !== platinumGid)),
      showPlatinum ? getBlackFridayProducts().catch(() => []) : [],
      showAmd ? getAmdProducts().catch(() => []) : [],
    ],
  );
  if (showAmd) {
    const getAmdReferencePrices = createAmdReferencePriceLookup(amdReferencePlans);
    pricingByGid[canhMeAmdGid] = (pricingByGid[canhMeAmdGid] ?? []).map(
      (product) => ({
        ...product,
        amdReferencePrices: getAmdReferencePrices(product),
      }),
    );
  }

  return (
    <CanhMePage
      pricingByGid={{
        ...pricingByGid,
        ...(showPlatinum ? { [platinumGid]: platinumProducts } : {}),
      }}
    />
  );
}

export default withPageSchema(Page, { path: "/canhme/", metadata });
