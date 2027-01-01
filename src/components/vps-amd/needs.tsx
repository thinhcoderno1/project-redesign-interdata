"use client";

import Image from "next/image";
import { amdNeeds } from "@/data/vps-amd";
import {
  findPlan,
  formatPrice,
  planOffer,
  planTitle,
} from "@/lib/vps-plan-price";
import { useAmdSelection } from "./amd-selection";
import styles from "./needs.module.css";

export function Needs() {
  const { plans, months, pickPlan } = useAmdSelection();
  return (
    <ul className={styles.needs}>
      {amdNeeds.map((need) => {
        const plan = findPlan(plans, need);
        const offer = plan && planOffer(plan, months);
        return (
          <li key={need.title}>
            <a
              href="#bang-gia"
              data-need-pid={plan?.pid}
              onClick={() => plan && pickPlan(plan)}
            >
              <span className={styles.need}>
                <Image
                  src={need.image}
                  alt=""
                  width={480}
                  height={480}
                  sizes="76px"
                />
                <span>
                  <strong>{need.title}</strong>
                  <span>{need.text}</span>
                </span>
              </span>
              <span className={styles.plan}>
                <span>
                  <strong>
                    {plan
                      ? planTitle(plan)
                      : `${need.cpu} vCPU, ${need.ram} GB RAM`}
                  </strong>
                  {offer && <span>{formatPrice(offer.perMonth)}/tháng</span>}
                </span>
                <span className={styles.action}>Xem gói</span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
