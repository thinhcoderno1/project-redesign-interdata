# Prompt sửa banner ưu đãi trên VS Code

Chuẩn bị: chép cả thư mục `banner-uu-dai` vào `docs/` của dự án website, tạo nhánh git mới, rồi dán lần lượt từng prompt dưới đây vào Claude Code.

---

## Prompt 1: Khảo sát và lập kế hoạch

```
Tôi muốn thay section banner ưu đãi ở trang chủ (dự án Next.js của interdata.vn) bằng thiết kế mới.

Tài liệu thiết kế:
- @docs/banner-uu-dai/banner-uu-dai.html là bản tham chiếu chính xác về bố cục, số đo, màu, câu chữ và hành vi
- @docs/banner-uu-dai/desktop.png và @docs/banner-uu-dai/mobile.png là ảnh mẫu

Section hiện tại nằm ngay dưới hero: <section id="uu-dai" class="promotions container">, là carousel 4 ảnh (track có id="promotion-slides", ảnh ở /images/promotion/).

Ở bước này CHƯA sửa file nào. Hãy:
1. Tìm component đang render section này, file CSS, nguồn dữ liệu 4 banner, và mọi nơi khác đang dùng lại chúng.
2. Xem dự án đang dùng TypeScript hay JavaScript, CSS Modules hay cách khác, thư viện icon nào, đo lường sự kiện bằng gì (GTM, GA4...).
3. Đọc các biến màu có sẵn trong CSS global (--brand-primary, --brand-strong, --brand-card...) để dùng lại.
4. Trình kế hoạch: file nào tạo mới, file nào sửa, phần nào là server component, phần nào là client component.

Nếu có điểm nào trong code khác với mô tả của tôi, hãy nói rõ. Dừng lại chờ tôi duyệt.
```

## Prompt 2: Thực hiện

```
Kế hoạch ổn, hãy triển khai theo đúng cách viết code sẵn có của dự án.

Giao diện
- Bám sát bản tham chiếu HTML ở cả 3 mốc 860px, 1020px, 1200px. Chuyển class sang cách viết CSS của dự án, không dán nguyên file HTML.
- Dùng lại font, container và biến màu có sẵn. Chỉ thêm biến mới cho màu vàng #ffb81f, màu LED #ffd166 và màu lưới #1c3796.
- Giữ id="uu-dai" để không hỏng các link neo.
- Không cài thêm thư viện, không dùng ảnh cho phần chữ.

Dữ liệu
- Tách toàn bộ mã giảm giá, giá, link và hạn chương trình ra một file cấu hình riêng, để lần sau chỉ sửa một chỗ.
- Nhãn phần trăm do một hàm tạo ra: trên 50% ghi "Tiết kiệm X%", từ 50% trở xuống ghi "Giảm X%".
- Dùng "định kỳ", không dùng "trọn đời".

Hành vi
- Thanh chuyển "50% kỳ đầu / 40% định kỳ" đổi con số lớn, nút, gợi ý và mã.
- Bấm "Lấy mã giảm 50%" thì sao chép mã, nút đổi thành "Chọn gói VPS" và dẫn tới /thue-vps/. Nếu trình duyệt chặn sao chép thì bôi đen mã để khách tự chép.
- Đồng hồ đếm tới 2026-12-30T00:00:00+07:00. Chỉ tính thời gian phía client sau khi mount để không lỗi hydration, và giữ sẵn chỗ để không giật layout.
- Hết hạn thì tự ẩn khối vàng và đồng hồ, chỉ còn 3 ưu đãi phụ. Việc kiểm tra hạn phải đúng cả khi trang được cache hoặc build tĩnh.

Đo lường
- Gửi sự kiện promo_select_code, promo_copy_code, promo_go_to_plans (kèm mã) và promo_offer_click (kèm tên ưu đãi) qua công cụ đo lường dự án đang dùng. Nếu chưa có, đẩy vào window.dataLayer khi nó tồn tại.

Phạm vi
- Chỉ sửa section này. Không đụng tới hero, thanh thông số và phần Dịch vụ VPS.
- Gỡ component carousel cũ nếu không còn nơi nào dùng. Giữ nguyên các file ảnh cũ.
- Không commit, không push.
```

## Prompt 3: Tự kiểm tra

```
Hãy kiểm tra lại phần vừa làm:
1. Chạy lint, kiểm tra kiểu (nếu có) và build. Sửa hết lỗi do thay đổi này gây ra.
2. So từng số đo với @docs/banner-uu-dai/banner-uu-dai.html, liệt kê chỗ nào lệch và lý do.
3. Kiểm tra ở các bề rộng 320, 390, 768, 1024, 1280, 1440: không tràn ngang, không cắt chữ.
4. Tạm đổi hạn về quá khứ để xem trạng thái hết hạn, rồi trả lại giá trị đúng.
5. Kiểm tra dùng được bằng bàn phím, có viền focus, và console không báo lỗi hydration.

Cuối cùng tóm tắt các file đã đổi và những việc bạn chưa kiểm tra được.
```

---

## Prompt chỉnh sửa nhỏ về sau

Đổi vị trí Platinum:

```
Trong file cấu hình ưu đãi, đưa VPS Platinum lên đầu danh sách ưu đãi phụ. Không đổi gì khác.
```

Đổi chương trình mới:

```
Cập nhật file cấu hình ưu đãi: mã [MÃ], giảm [X]% kỳ đầu, hạn đến hết [NGÀY/THÁNG/NĂM] giờ Việt Nam. Không sửa component. Kiểm tra lại nhãn, nút và đồng hồ.
```

Giao diện bị lệch (kèm ảnh chụp màn hình):

```
Ảnh đính kèm là banner ở bề rộng [390]px. [Mô tả chỗ sai]. So với @docs/banner-uu-dai/mobile.png, tìm nguyên nhân trong CSS và chỉ sửa đúng chỗ đó.
```
