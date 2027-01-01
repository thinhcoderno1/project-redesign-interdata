"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { configuratorMonths } from "@/data/vps-amd";
import { formatPrice, planOffer, planTitle } from "@/lib/vps-plan-price";
import { AmdRegisterLink, CycleSwitch, PriceUnavailable } from "./amd-controls";
import { billing, fitOf, useAmdSelection } from "./amd-selection";
import styles from "./configurator.module.css";
import shared from "@/components/thue-vps/shared.module.css";

export function Configurator() {
  const { plans, selected, months, pickPlan } = useAmdSelection();
  const slider = useRef<HTMLInputElement>(null);

  // The slider may have been moved before the page became interactive.
  useEffect(() => {
    const input = slider.current;
    if (input && input.value !== input.defaultValue)
      pickPlan(plans[Number(input.value)]);
    // Only on load: afterwards every move goes through onChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!selected)
    return (
      <div className={styles.panel}>
        <h2>Chọn cấu hình bạn cần</h2>
        <PriceUnavailable />
      </div>
    );
  const index = plans.indexOf(selected);
  const last = Math.max(1, plans.length - 1);
  const offer = planOffer(selected, months);
  const { total, saving } = billing(selected, months);
  const fit = fitOf(selected);
  const specs = [
    { value: selected.cpu, label: "vCPU EPYC Gen 2/3" },
    { value: selected.ram && `${selected.ram} GB`, label: "RAM" },
    { value: selected.disk && `${selected.disk} GB`, label: "Ổ NVMe Gen 4" },
    { value: selected.bandwidth, label: "Băng thông/tháng" },
  ];
  return (
    <div className={styles.panel} data-configurator data-pid={selected.pid}>
      <div className={styles.heading}>
        <h2>
          <label htmlFor="cau-hinh">Kéo để chọn cấu hình bạn cần</label>
        </h2>
        <CycleSwitch only={configuratorMonths} className={styles.cycles} />
      </div>
      <input
        ref={slider}
        id="cau-hinh"
        className={styles.slider}
        type="range"
        min={0}
        max={plans.length - 1}
        step={1}
        value={index}
        aria-valuetext={planTitle(selected)}
        style={{ "--filled": `${(index / last) * 100}%` } as CSSProperties}
        onChange={(event) => pickPlan(plans[Number(event.target.value)])}
      />
      <div className={styles.ends} aria-hidden="true">
        <span>{planTitle(plans[0])}</span>
        <span>{planTitle(plans[plans.length - 1])}</span>
      </div>
      <div className={styles.result}>
        <div>
          <dl className={styles.specs}>
            {specs.map(
              ({ value, label }) =>
                value && (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ),
            )}
          </dl>
          {fit && (
            <p className={styles.fit}>
              Hợp với: <strong>{fit}</strong>
            </p>
          )}
        </div>
        <div className={styles.order}>
          <div className={styles.price}>
            <p>
              <strong>{offer ? formatPrice(offer.perMonth) : "Liên hệ"}</strong>
              {offer && <span>/tháng</span>}
            </p>
            <p>{total}</p>
            <p className={styles.saving}>{saving}</p>
          </div>
          <AmdRegisterLink
            plan={selected}
            source="configurator"
            className={shared.accentButton}
          >
            Đăng ký gói này
          </AmdRegisterLink>
        </div>
      </div>
    </div>
  );
}
