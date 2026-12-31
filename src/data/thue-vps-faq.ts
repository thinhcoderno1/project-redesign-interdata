import content from "./vps-content.json";

// Số thứ tự trong vps-content.json của 5 câu hiện sẵn, theo thứ tự trên trang.
const featured = [2, 1, 17, 4, 3];
const items = content.faq.items.map(({ question, answer }) => ({
  question: question.replace(/^\d+\.\s*/, ""),
  answer,
}));

export const featuredFaqCount = featured.length;
/** Dùng chung cho phần hiển thị và dữ liệu có cấu trúc FAQPage. */
export const vpsFaqs = [
  ...featured.map((number) => items[number - 1]),
  ...items.filter((_, index) => !featured.includes(index + 1)),
];
