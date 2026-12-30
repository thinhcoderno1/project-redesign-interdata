type PromoEvent =
  | {
      event: "promo_select_plan" | "promo_plan_click";
      promo_plan: string;
      /** GB */
      promo_ram: number;
      /** VND per year; null when the price is not known. */
      promo_price: number | null;
    }
  | { event: "promo_offer_click"; promo_offer: string };

/** Queues the event for GTM; does nothing where GTM is not loaded. */
export function trackPromo(event: PromoEvent) {
  const { dataLayer } = window as Window & {
    dataLayer?: Record<string, unknown>[];
  };
  dataLayer?.push({ ...event, page_path: window.location.pathname });
}
