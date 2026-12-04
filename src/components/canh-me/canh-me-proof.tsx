import { SuccessStories } from "@/components/shared/success-stories";
import PressSection from "./PressSection";
import styles from "./canh-me-proof.module.css";
import eyebrowStyles from "./eyebrow.module.css";

export function CanhMeProof() {
  return (
    <>
      <SuccessStories
        withBadgeIcons
        eyebrowClassName={`${eyebrowStyles.eyebrow} ${styles.eyebrowSpacing}`}
      />
      <div className={styles.proof}>
        <PressSection />
      </div>
    </>
  );
}
