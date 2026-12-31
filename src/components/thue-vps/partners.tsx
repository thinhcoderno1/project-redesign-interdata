import Image from "next/image";
import type { CSSProperties } from "react";
import { partnerLogos } from "@/data/thue-vps";
import styles from "./proof.module.css";

type Logo = (typeof partnerLogos)[number];

/** Shows only the drawn area of a logo file, at the given height. */
function PartnerLogo({ logo, hidden }: { logo: Logo; hidden: boolean }) {
  const [width, height] = logo.size;
  const [x, y, w, h] = logo.crop ?? [0, 0, 1, 1];
  const boxWidth = (logo.height * (w * width)) / (h * height);
  const imageWidth = boxWidth / w;
  return (
    <li>
      <span
        className={styles.partnerImage}
        style={
          {
            "--logo-w": `${boxWidth}px`,
            "--logo-h": `${logo.height}px`,
          } as CSSProperties
        }
      >
        <Image
          src={`/images/technology-partners/${logo.asset}`}
          alt={hidden || logo.text ? "" : logo.name}
          width={width}
          height={height}
          sizes={`${Math.ceil(imageWidth)}px`}
          style={{
            width: imageWidth,
            height: logo.height / h,
            left: -x * imageWidth,
            top: (-y * logo.height) / h,
          }}
        />
      </span>
      {logo.text}
    </li>
  );
}

export function Partners() {
  return (
    <div className={styles.partners}>
      <h3>
        Đối tác <span>công nghệ</span>
      </h3>
      <div
        className={styles.marquee}
        tabIndex={0}
        role="region"
        aria-label="Đối tác công nghệ"
      >
        <div className={styles.belt}>
          {[false, true].map((copy) => (
            <ul key={String(copy)} aria-hidden={copy || undefined}>
              {partnerLogos.map((logo) => (
                <PartnerLogo key={logo.name} logo={logo} hidden={copy} />
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
