# Tiêu chí review toàn bộ page đã implement

Mục tiêu: không còn gap khiến người dùng khó hiểu, kẹt hoặc mất dữ liệu. Review đi từ lớn xuống nhỏ, theo ba lớp. Kết quả ghi vào `docs/review-findings.md`.

## Cách thực hiện

1. Lập **bảng kiểm** (page × trạng thái × action) từ design canvas và code, dùng các tiêu chí dưới đây.
2. **Chạy thật** bằng Playwright, chụp từng trạng thái (ép lỗi, offline, dữ liệu rỗng và nhiều), không chỉ đọc code.
3. Mỗi phát hiện ghi kèm mức độ, ảnh và đề xuất sửa.
4. Người quyết định chọn mục nào sửa. Mỗi lần sửa thêm test để không tái phát.

## Mức độ của phát hiện

| Mức | Nghĩa |
|---|---|
| **Chặn** | Người dùng kẹt, mất dữ liệu, hoặc làm sai mà không biết |
| **Khó hiểu** | Làm được nhưng người dùng không biết chuyện gì đang xảy ra hoặc làm gì tiếp |
| **Nhỏ** | Trau chuốt: chữ, khoảng cách, nhất quán |

## Lớp 1: Hành trình người dùng (lỗ hổng lớn)

Đi từng kịch bản từ đầu đến cuối, không đi theo từng page.

Kịch bản tối thiểu:
- Người mới: mở app → onboarding → bài đầu → ôn tập → quay lại hôm sau.
- Khách đăng ký, đăng nhập máy khác, quên mật khẩu, xác minh email, xóa tài khoản.
- Offline giữa chừng; quay lại sau 5 ngày; hết bài để học; hết thẻ để ôn.
- Đời thường: vào hub → làm tình huống → từ xuất hiện ở ôn tập.

Tiêu chí:
- [ ] Không có **ngõ cụt**: màn nào cũng có bước tiếp theo rõ ràng.
- [ ] Không có **màn mồ côi**: mọi tính năng đều có lối vào.
- [ ] Người dùng luôn biết mình đang ở đâu, vừa làm gì, làm gì tiếp.
- [ ] Tiến độ, điểm, chuỗi ngày nhất quán giữa các màn (Home, Hành trình, Ôn tập, Cài đặt).
- [ ] Chuyển trạng thái (khách → có tài khoản, offline → online) không làm mất hay nhân đôi dữ liệu.

## Lớp 2: Từng page và từng trạng thái

Mỗi page đi qua ma trận sau.

| Trục | Các trường hợp |
|---|---|
| Dữ liệu | đang tải, rỗng, ít, nhiều, lỗi tải, lỗi một phần, offline |
| Người dùng | khách, đã đăng nhập, người mới, người dùng lâu, bị khóa, bị giới hạn |
| Thiết bị | mobile, desktop, chữ phóng 200%, chỉ bàn phím, trình đọc màn hình |

Tiêu chí:
- [ ] Mỗi trạng thái có UI riêng, không trắng trang, không kẹt skeleton.
- [ ] Mọi lỗi đều có đường thoát hoặc "Thử lại".
- [ ] Nội dung đúng ngữ cảnh: số ít/nhiều, "0 bài", ngày giờ, múi giờ.
- [ ] Đối chiếu canvas: mọi lệch đều là lệch có chủ ý và đã ghi trong `implementation-plan.md`.
- [ ] Truy cập: axe sạch, thứ tự tab đúng, focus nhìn thấy, tên truy cập (aria) đủ, độ tương phản đạt.
- [ ] Deep link, Back, tải lại và mở nhiều tab không làm hỏng trạng thái.

## Lớp 3: Hành vi của từng action (chi tiết nhỏ)

Với mỗi nút, form, link, hỏi cùng một bộ câu:
- [ ] Bấm xong có phản hồi ngay không?
- [ ] Nút bị vô hiệu hóa khi đang xử lý (chống bấm đôi)?
- [ ] Thành công thì báo gì? Thất bại thì báo gì, có giữ lại dữ liệu đã nhập?
- [ ] Hành động nguy hiểm có xác nhận và nói rõ hậu quả? Hoàn tác được không?
- [ ] Ghi nền bị từ chối (rules, mạng) thì người dùng thấy gì? Hiện tại chỉ ghi log, cần xem có gap không.
- [ ] Kiểm tra dữ liệu nhập: thông báo lỗi cụ thể, đặt đúng chỗ, đọc được bằng trình đọc màn hình.
- [ ] Chuỗi chữ: thuật ngữ nhất quán, giọng văn thống nhất, không còn chuỗi hard-code ngoài `lib/copy/vi.ts`.
- [ ] Giá trị hard-code lẽ ra phải cấu hình được (Remote Config) thì đã chuyển chưa.
- [ ] Vùng chạm đủ lớn (≥ 44px) và không bị thanh điều hướng che.

## Phạm vi page

Onboarding, Home, Lộ trình, Bài học, Ôn tập, Luyện tập, Hành trình, Recap, Comeback, Cài đặt, Tài khoản (đăng ký, đăng nhập, quên mật khẩu, xác minh, xóa), Sao lưu (đang ẩn, review khi bật cờ), Nhật Bản đời thường (đang ẩn, review khi bật cờ), các màn lỗi và 404.

## Thứ tự làm

1. Lớp 1 trước vì lỗ hổng lớn nhất thường nằm giữa các page.
2. Lớp 2 theo page, ưu tiên màn người dùng gặp nhiều nhất (Home, Bài học, Ôn tập).
3. Lớp 3 gộp vào lúc review từng page.
