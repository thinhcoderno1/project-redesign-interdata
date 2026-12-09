import styles from "./pricing-snapshot-note.module.css";

export function PricingSnapshotNote({
  products,
}: {
  products: readonly { priceSnapshotDate?: string }[];
}) {
  const date = products.find(
    (product) => product.priceSnapshotDate,
  )?.priceSnapshotDate;
  if (!date) return null;

  return (
    <p className={styles.note}>
      Giá tham khảo ngày{" "}
      <time dateTime={date}>{date.split("-").reverse().join("/")}</time>. Vui
      lòng kiểm tra giá và tình trạng gói trên trang đăng ký.
    </p>
  );
}
