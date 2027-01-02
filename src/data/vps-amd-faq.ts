import { sharedAnswers, type VpsFaq } from "./thue-vps-faq";

/** Dùng chung cho phần hiển thị và dữ liệu có cấu trúc FAQPage. */
export const amdFaq: VpsFaq[] = [
  {
    question: "VPS AMD là gì?",
    answer:
      "VPS AMD là máy chủ ảo chạy trên nền tảng CPU AMD. Bạn sử dụng vCPU, RAM và dung lượng lưu trữ theo gói đã chọn, với quyền quản trị riêng để cài đặt website, ứng dụng hoặc môi trường phát triển.",
  },
  {
    question: "Dùng thử 5 ngày miễn phí thế nào?",
    answer:
      "Bạn dùng VPS trong 5 ngày rồi quyết định. Nếu quá hạn mà không thanh toán, dữ liệu trên máy và các bản sao lưu sẽ bị xóa, nên hãy tự lưu lại phần quan trọng.",
  },
  {
    question: "Giá trên bảng là giá mỗi tháng hay tổng tiền?",
    answer:
      "Số lớn là giá mỗi tháng. Dòng ngay dưới là tổng tiền bạn trả cho cả chu kỳ. Trả từ 12 tháng trở lên thì rẻ hơn 10–20%.",
  },
  {
    question: "VPS AMD chạy EPYC Gen 2 hay Gen 3?",
    answer:
      "InterData dùng cả hai thế hệ. Nếu cần biết chính xác mẫu CPU, bạn hỏi InterData trước khi đăng ký.",
  },
  {
    question: "VPS của tôi có được dùng cả 64 nhân của EPYC không?",
    answer:
      "Không. 64 nhân là mức cao nhất của CPU vật lý trên máy chủ, tùy mẫu EPYC. VPS nhận đúng số vCPU và RAM ghi trong gói bạn chọn.",
  },
  {
    question: "Dùng thiếu tài nguyên thì nâng cấp ra sao?",
    answer:
      "Bạn nâng CPU, RAM hoặc ổ cứng ngay trong trang quản trị. Dữ liệu giữ nguyên, máy chỉ khởi động lại trong 1–2 phút.",
  },
  {
    question: "VPS AMD cài được hệ điều hành nào?",
    answer:
      "Các bản Linux như Ubuntu, Debian, AlmaLinux và Fedora. Bạn có quyền root nên tự cài thêm phần mềm được. Cài lại hệ điều hành sẽ xóa dữ liệu, hãy sao lưu trước.",
  },
  {
    question: "Muốn hoàn tiền thì làm gì?",
    answer: sharedAnswers.refund,
  },
  {
    question: "Máy chủ đặt ở đâu?",
    answer:
      "VPS AMD đặt tại datacenter ở TP. Hồ Chí Minh. Máy chủ gần người dùng Việt Nam nên độ trễ thấp, website tải nhanh và ổn định hơn so với VPS quốc tế.",
  },
];
