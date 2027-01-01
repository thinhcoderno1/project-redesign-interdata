import { findPlan, formatPrice, lowestOverall } from "@/lib/vps-plan-price";
import { starterPlan, vpsNeeds, type VpsPlansByLine } from "./thue-vps";
import content from "./vps-content.json";

export type VpsFaq = { question: string; answer: string };

// Số thứ tự trong vps-content.json của 5 câu hiện sẵn, theo thứ tự trên trang.
const featured = [2, 1, 17, 4, 3];

// vps-content.json là bản chụp của trang cũ nên giữ nguyên; câu trả lời đã
// viết lại nằm ở đây, theo số thứ tự trong file đó.
const rewritten: Record<number, string> = {
  2: 'Bạn nhắn InterData để đăng ký và dùng thử trong 5 ngày. Muốn dùng tiếp, hãy thanh toán trước khi hết hạn. Nếu không, dữ liệu trên máy và các bản sao lưu sẽ bị xóa, nên hãy tải dữ liệu quan trọng về trước. Điều kiện chi tiết có trong <a href="/dieu-khoan-su-dung-dich-vu/">Điều khoản sử dụng dịch vụ</a>.',
  3: 'Với VPS, InterData nhận yêu cầu hoàn tiền khi bạn không nhận được thông tin dịch vụ trong 3 ngày làm việc sau khi thanh toán, hoặc dịch vụ không đúng mô tả trên website. Bạn gửi ticket từ email đăng ký, InterData xác nhận trong 1–5 ngày làm việc và hoàn vào số dư tài khoản trong 30 ngày làm việc. Số dư dùng để đăng ký dịch vụ khác. Xem <a href="/quy-dinh-doi-tra-va-hoan-tien/">Quy định đổi trả và hoàn tiền</a>.',
  4: "Toàn bộ hạ tầng VPS của InterData được đặt tại <strong>Datacenter trong nước (TP. Hồ Chí Minh và Hà Nội)</strong>, đảm bảo độ trễ (latency) cực thấp cho người dùng tại Việt Nam. Đây là lợi thế lớn so với VPS quốc tế — tốc độ tải trang nhanh hơn và ổn định hơn.",
  7: "Không có giới hạn số website. Số lượng thực tế tùy lượt truy cập, mã nguồn và cách tối ưu máy chủ. Hãy bắt đầu với một website, theo dõi RAM và CPU vài ngày rồi thêm dần.",
  8: "Có. Mỗi VPS có 1 địa chỉ IPv4 công khai, không dùng chung với khách khác. Bạn có thể mua thêm IPv4 hoặc IPv6.",
  12: "Có, InterData chuyển website và database sang VPS miễn phí. Bạn nên giữ dịch vụ cũ cho đến khi website chạy ổn trên VPS mới rồi hãy trỏ tên miền, để hạn chế gián đoạn.",
  14: "Được. Thông qua trang quản trị (Client Portal) của InterData, Quý khách có thể <strong>chủ động cài lại hệ điều hành Linux</strong> như Ubuntu, Debian, AlmaLinux, Fedora hoặc CentOS bằng tính năng Rebuild 1-click mà không cần liên hệ kỹ thuật hỗ trợ.",
};
const items: VpsFaq[] = content.faq.items.map(
  ({ question, answer }, index) => ({
    question: question.replace(/^\d+\.\s*/, ""),
    answer: rewritten[index + 1] ?? answer,
  }),
);

/** Câu hỏi về giá; câu nào thiếu dữ liệu giá thì không hiện. */
function priceFaqs(plans: VpsPlansByLine): VpsFaq[] {
  const lowest = lowestOverall(plans);
  const starter = findPlan(plans[starterPlan.line], starterPlan);
  const starterPrice = starter?.soldOut ? undefined : starter?.totals.monthly;
  const wordpress = vpsNeeds[0];
  const wordpressPrice = findPlan(plans[wordpress.line], wordpress)?.totals
    .monthly;
  const starterSpecs = `${starterPlan.cpu} vCPU, ${starterPlan.ram} GB RAM`;
  const faqs: VpsFaq[] = [];
  if (lowest !== null)
    faqs.push({
      question: "Thuê VPS giá bao nhiêu một tháng?",
      answer: [
        `Tại InterData, giá thuê VPS bắt đầu từ ${formatPrice(lowest)}/tháng${
          starterPrice === lowest
            ? ` cho gói VPS Linux ${starterSpecs}, ${starterPlan.disk} GB NVMe`
            : ""
        }.`,
        ...(wordpressPrice
          ? [
              `Gói ${wordpress.cpu} vCPU, ${wordpress.ram} GB RAM hợp với một website WordPress có giá ${formatPrice(wordpressPrice)}/tháng.`,
            ]
          : []),
        "Trả từ 12 tháng thường rẻ hơn trả từng tháng.",
      ].join(" "),
    });
  if (starterPrice)
    faqs.push({
      question: `VPS giá rẻ ${formatPrice(starterPrice)}/tháng chạy được gì?`,
      answer: `Gói này có ${starterPlan.cpu} vCPU, ${starterPlan.ram} GB RAM và ${starterPlan.disk} GB NVMe, đủ để học Linux, chạy bot nhỏ hoặc một trang giới thiệu ít người xem. Website WordPress nhiều plugin, cửa hàng online hoặc n8n nên dùng từ 2 GB RAM trở lên.`,
    });
  return faqs;
}

/** Dùng chung cho phần hiển thị và dữ liệu có cấu trúc FAQPage. */
export function buildVpsFaqs(plans: VpsPlansByLine) {
  const shown: VpsFaq[] = [
    ...priceFaqs(plans),
    {
      question: "Có thuê VPS theo giờ hoặc theo ngày được không?",
      answer:
        "Các gói trên trang này tính theo tháng, ngắn nhất là 1 tháng; VPS Gold và VPS tại Hà Nội từ 3 tháng. Nếu chỉ cần thử, bạn có thể đăng ký dùng thử 5 ngày miễn phí.",
    },
    ...featured.map((number) => items[number - 1]),
  ];
  return {
    /** Câu hiện sẵn. */
    shown,
    /** Câu nằm trong phần "Xem tất cả". */
    more: items.filter((_, index) => !featured.includes(index + 1)),
  };
}
export type VpsFaqs = ReturnType<typeof buildVpsFaqs>;
