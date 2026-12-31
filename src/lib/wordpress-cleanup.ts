const EZ_TOC = String.raw`\[\/?ez-toc(?:\s[^\]<]*)?\/?\]`;
const ezTocParagraph = new RegExp(
  String.raw`<p(?:\s[^>]*)?>\s*(?:${EZ_TOC}\s*)+<\/p>`,
  "gi",
);
const ezTocShortcode = new RegExp(EZ_TOC, "gi");

/** Chỉ bỏ shortcode ez-toc; ngoặc vuông khác có thể là code trong bài. */
export function stripEzToc(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(ezTocParagraph, "").replace(ezTocShortcode, "");
}

/** Ghi log bài hỏng bị bỏ qua. Bài chưa xuất bản là hợp lệ nên không ghi. */
export function warnSkippedPost(source: string, value: unknown) {
  const post = (typeof value === "object" && value !== null ? value : {}) as {
    id?: unknown;
    slug?: unknown;
    status?: unknown;
  };
  if (typeof post.status === "string" && post.status !== "publish") return;
  console.warn(`[${source}] Bỏ qua bài có dữ liệu hỏng:`, {
    id: post.id,
    slug: post.slug,
  });
}
