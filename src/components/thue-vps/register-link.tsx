import type { ReactNode } from "react";
import { contactDetails } from "@/data/contact";

/** Checkout link of a plan, or the Zalo chat when it cannot be ordered. */
export function RegisterLink({
  href: checkout,
  soldOut = false,
  label,
  plan,
  months,
  source,
  className,
  children = "Đăng ký",
}: {
  href?: string;
  soldOut?: boolean;
  /** Plan and cycle, read out after the button text. */
  label: string;
  /** Plan name and cycle reported to analytics on click. */
  plan: string;
  months: number;
  /** Where the button sits, for pages with more than one place to order. */
  source?: string;
  className: string;
  children?: ReactNode;
}) {
  const href = soldOut ? undefined : checkout;
  return (
    <a
      className={className}
      href={href ?? contactDetails.zalo}
      target="_blank"
      data-order-plan={href && plan}
      data-order-months={href && months}
      data-order-source={href && source}
      rel={href ? "nofollow noopener noreferrer" : "noopener noreferrer"}
    >
      {href ? children : soldOut ? "Hết hàng, liên hệ" : "Liên hệ"}
      <span className="sr-only"> {label}</span>
    </a>
  );
}
