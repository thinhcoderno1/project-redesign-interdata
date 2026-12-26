type PromoEvent =
  | {
      event: "promo_select_code" | "promo_copy_code" | "promo_go_to_plans";
      promo_code: string;
    }
  | { event: "promo_offer_click"; promo_offer: string };

/** Queues the event for GTM; does nothing where GTM is not loaded. */
export function trackPromo(event: PromoEvent) {
  const { dataLayer } = window as Window & {
    dataLayer?: Record<string, unknown>[];
  };
  dataLayer?.push({ ...event, page_path: window.location.pathname });
}
