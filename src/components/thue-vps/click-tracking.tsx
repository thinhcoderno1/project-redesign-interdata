"use client";

import { useEffect } from "react";

export type ContactChannel = "trial" | "zalo" | "phone";
type ClickEvent =
  | {
      event: "vps_order_click";
      plan: string;
      billing_cycle: number;
      click_source?: string;
    }
  | { event: "vps_contact_click"; channel: ContactChannel };

/**
 * Sends order and contact clicks to GTM while this page is open, including the
 * floating contact buttons and the footer, which live outside the page.
 * Order links carry data-order-plan and data-order-months (RegisterLink);
 * data-order-source is added to the event when a page sets it.
 */
export function ClickTracking({
  contacts,
}: {
  /** Channel of each contact link, by its exact href. */
  contacts: Record<string, ContactChannel>;
}) {
  useEffect(() => {
    function track(event: MouseEvent) {
      const link =
        event.target instanceof Element ? event.target.closest("a") : null;
      if (!link) return;
      const { orderPlan, orderMonths, orderSource } = link.dataset;
      const channel = contacts[link.getAttribute("href") ?? ""];
      let entry: ClickEvent;
      if (orderPlan)
        entry = {
          event: "vps_order_click",
          plan: orderPlan,
          billing_cycle: Number(orderMonths),
          ...(orderSource && { click_source: orderSource }),
        };
      else if (channel) entry = { event: "vps_contact_click", channel };
      else return;
      // GTM reads what was queued before it loaded.
      const analytics = window as Window & { dataLayer?: ClickEvent[] };
      analytics.dataLayer ??= [];
      analytics.dataLayer.push(entry);
    }
    document.addEventListener("click", track);
    return () => document.removeEventListener("click", track);
  }, [contacts]);
  return null;
}
