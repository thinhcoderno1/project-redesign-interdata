import { findPlan, formatPrice, lowestOverall } from "@/lib/vps-plan-price";
import { starterPlan, vpsNeeds, type VpsPlansByLine } from "./thue-vps";
import content from "./vps-content.json";

export type VpsFaq = { question: string; answer: string };

// Số thứ tự trong vps-content.json của các câu hiện sẵn sau hai câu về giá.
const featured = [2, 1, 17];

// vps-content.json là bản chụp của trang cũ nên giữ nguyên, chỉ lấy câu hỏi.
// Câu trả lời của trang này nằm ở đây, theo số thứ tự trong file đó; mỗi câu
// tối đa 3 câu ngắn, trừ câu hoàn tiền cần ghi đủ điều kiện.
const answers: Record<number, string> = {
  1: "Có, bạn trả theo tháng được và không phải cam kết dài hạn. Riêng VPS Gold và các gói VPS tại Hà Nội trả từ 3 tháng. Trả từ 12 tháng thường rẻ hơn trả từng tháng.",
  2: 'Bạn nhắn InterData để đăng ký và dùng thử trong 5 ngày. Nếu không thanh toán trước khi hết hạn, dữ liệu trên máy và các bản sao lưu sẽ bị xóa, nên hãy tải dữ liệu quan trọng về trước. Điều kiện chi tiết có trong <a href="/dieu-khoan-su-dung-dich-vu/">Điều khoản sử dụng dịch vụ</a>.',
  3: 'Với VPS, InterData nhận yêu cầu hoàn tiền khi bạn không nhận được thông tin dịch vụ trong 3 ngày làm việc sau khi thanh toán, hoặc dịch vụ không đúng mô tả trên website. Bạn gửi ticket từ email đăng ký, InterData xác nhận trong 1–5 ngày làm việc và hoàn vào số dư tài khoản trong 30 ngày làm việc. Số dư dùng để đăng ký dịch vụ khác. Xem <a href="/quy-dinh-doi-tra-va-hoan-tien/">Quy định đổi trả và hoàn tiền</a>.',
  4: "VPS đặt tại datacenter trong nước, ở TP. Hồ Chí Minh và Hà Nội. Máy chủ gần người dùng Việt Nam nên độ trễ thấp, website tải nhanh và ổn định hơn so với VPS quốc tế.",
  5: "NVMe U.2 có chỉ số IOPS cao gấp nhiều lần SSD SATA thông thường. Nhờ vậy database truy xuất nhanh hơn và website xử lý được nhiều lượt truy cập hơn.",
  6: "Tùy gói, từ 800 GB/tháng đến không giới hạn. Nếu dùng hết lưu lượng tốc độ cao, hệ thống có thể hạ băng thông theo chính sách. Bạn có thể nâng cấp thêm để giữ tốc độ.",
  7: "Không có giới hạn số website. Số lượng thực tế tùy lượt truy cập, mã nguồn và cách tối ưu máy chủ. Hãy bắt đầu với một website, theo dõi RAM và CPU vài ngày rồi thêm dần.",
  8: "Có. Mỗi VPS có 1 địa chỉ IPv4 công khai, không dùng chung với khách khác. Bạn có thể mua thêm IPv4 hoặc IPv6.",
  9: "Có, ở mức cơ bản. Hệ thống mạng có firewall 10 Gbps giúp hạn chế các cuộc tấn công thông thường. Dự án cần bảo mật cao nên dùng thêm giải pháp chống DDoS chuyên sâu.",
  10: "Ubuntu hợp với người mới vì có nhiều tài liệu. Debian ưu tiên sự ổn định, còn AlmaLinux hợp với người quen hệ RHEL. Hãy chọn theo yêu cầu của ứng dụng và control panel bạn định cài.",
  11: 'VPS được tự động khởi tạo ngay sau khi thanh toán thành công. Thông tin đăng nhập (IP, user, mật khẩu) được gửi về email đăng ký trong 1–3 phút. Nhận được rồi, bạn làm theo <a href="/blog/cach-dang-nhap-vps-tren-may-tinh/">cách đăng nhập VPS trên máy tính</a>.',
  12: "Có, InterData chuyển website và database sang VPS miễn phí. Bạn nên giữ dịch vụ cũ cho đến khi website chạy ổn trên VPS mới rồi hãy trỏ tên miền, để hạn chế gián đoạn.",
  13: "Có. Bạn có quyền root, toàn quyền cài phần mềm và tùy chỉnh cấu hình Linux.",
  14: "Được. Bạn tự cài lại Ubuntu, Debian, AlmaLinux, Fedora hoặc CentOS bằng tính năng Rebuild trong trang quản trị. Không cần liên hệ kỹ thuật.",
  15: "Có. Hệ thống cài tự động được cPanel, DirectAdmin, CyberPanel, aaPanel, FastPanel và script tối ưu như WPTangToc. Việc cài đặt chạy ngay khi khởi tạo VPS.",
  16: "Có. InterData sao lưu tự động mỗi tuần một lần và giữ 2 bản gần nhất. Bạn vẫn nên tự sao lưu thêm bằng công cụ trên control panel.",
  17: "Có, bạn nâng CPU, RAM hay ổ cứng ngay trên trang quản trị. Dữ liệu không bị mất, máy chỉ khởi động lại trong 1–2 phút để nhận cấu hình mới.",
  18: "Bạn có thể hạ RAM và CPU, nhưng không giảm được dung lượng ổ cứng vì dễ mất dữ liệu. Vì vậy nên bắt đầu với gói vừa đủ rồi nâng dần.",
  19: "InterData hỗ trợ kỹ thuật 24/7, kể cả lễ, Tết. Bạn liên hệ qua ticket trên trang quản lý khách hàng, livechat, hotline hoặc fanpage.",
  20: "Bạn có thể chuyển khoản ngân hàng, dùng thẻ Visa/Mastercard, ví MoMo, VNPay hoặc PayPal.",
};
/** Câu trả lời mà trang /vps-amd/ dùng chung. */
export const sharedAnswers = { refund: answers[3] };

const items: VpsFaq[] = content.faq.items.map(({ question }, index) => ({
  question: question.replace(/^\d+\.\s*/, ""),
  answer: answers[index + 1],
}));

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
      answer: `Gói này có ${starterPlan.cpu} vCPU, ${starterPlan.ram} GB RAM và ${starterPlan.disk} GB NVMe, đủ để học Linux, chạy bot nhỏ hoặc một trang giới thiệu ít người xem. Website WordPress nhiều plugin, cửa hàng online hoặc n8n nên dùng từ 2 GB RAM trở lên. Đọc thêm <a href="/blog/vps-la-gi/">VPS là gì</a> và <a href="/blog/cau-hinh-vps-de-chay-website/">cách cấu hình VPS để chạy website</a>.`,
    });
  return faqs;
}

/** Dùng chung cho phần hiển thị và dữ liệu có cấu trúc FAQPage. */
export function buildVpsFaqs(plans: VpsPlansByLine) {
  const shown: VpsFaq[] = [
    ...priceFaqs(plans),
    ...featured.map((number) => items[number - 1]),
  ];
  return {
    /** Câu hiện sẵn. */
    shown,
    /** Câu nằm trong phần "Xem tất cả". */
    more: [
      {
        question: "Có thuê VPS theo giờ hoặc theo ngày được không?",
        answer:
          "Các gói trên trang này tính theo tháng, ngắn nhất là 1 tháng; VPS Gold và VPS tại Hà Nội từ 3 tháng. Nếu chỉ cần thử, bạn có thể đăng ký dùng thử 5 ngày miễn phí.",
      },
      ...items.filter((_, index) => !featured.includes(index + 1)),
    ],
  };
}
export type VpsFaqs = ReturnType<typeof buildVpsFaqs>;
