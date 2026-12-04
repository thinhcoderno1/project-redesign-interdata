import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./eyebrow.module.css";

export function CanhMeEyebrow({
  icon: Icon,
  children,
  className,
}: {
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={className ? `${styles.eyebrow} ${className}` : styles.eyebrow}
    >
      <Icon size={16} aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}
