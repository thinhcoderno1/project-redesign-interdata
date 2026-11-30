// The release API supplies codes, configurations, cycles and checkout links at opening.

export const blackFridayFlashSaleFreeOffers = [
  {
    id: "freeAmd",
    plan: "VPS AMD",
  },
  {
    id: "freePlatinum",
    plan: "VPS Platinum",
  },
  {
    id: "free",
    plan: "tên miền .COM",
    subtitle: "Săn Tên Miền Đẹp Cho Thương Hiệu Của Bạn",
  },
] as const;

const flashSaleGroups = [
  {
    id: "vps",
    hidden: false,
    title: "Flash Sale VPS Platinum Giảm Đến 99%",
    offers: [
      {
        id: "vps99",
        plan: "VPS Platinum",
        discount: 99,
      },
      {
        id: "vps70",
        plan: "VPS Platinum",
        discount: 70,
      },
      {
        id: "vps60",
        plan: "VPS Platinum",
        discount: 60,
      },
    ],
  },
  {
    id: "cloud",
    hidden: true,
    title: "Flash Sale Cloud Platinum Giảm Đến 61%",
    offers: [
      {
        id: "cloud61",
        plan: "Cloud Platinum",
        discount: 61,
      },
      {
        id: "cloud51",
        plan: "Cloud Platinum",
        discount: 51,
      },
      {
        id: "cloud41",
        plan: "Cloud Platinum",
        discount: 41,
      },
    ],
  },
] as const;

export const blackFridayFlashSaleGroups = flashSaleGroups.filter(
  ({ hidden }) => !hidden,
);

export type FlashSaleOfferId =
  | (typeof blackFridayFlashSaleFreeOffers)[number]["id"]
  | (typeof flashSaleGroups)[number]["offers"][number]["id"];

export type PublishedFlashSaleOffer = {
  code: string;
  checkoutHref: string;
  specs?: string;
  cycle?: string;
};

export type FlashSaleRelease = {
  serverNow: number;
  startsAt: string;
  nextStartsAt: string | null;
  endsAt: string | null;
  status: "upcoming" | "live" | "ended";
  offers: Partial<Record<FlashSaleOfferId, PublishedFlashSaleOffer>>;
};
