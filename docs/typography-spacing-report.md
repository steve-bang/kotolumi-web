# Báo cáo hiện trạng: Typography, Spacing, Radius và Elevation

> **Đã được thay thế** bởi [design-foundation.md](./design-foundation.md). Giữ lại làm hiện trạng trước khi áp dụng.

Ngày khảo sát: 2026-12-12. Đây là ảnh chụp hiện trạng và đề xuất, **chưa phải quy chuẩn**. Số liệu đếm class Tailwind trong các file `.tsx` của `app/`, `components/`, `features/`, chưa đo trên app đang chạy.

**Tóm tắt:** chưa có hệ token. Ngoài hai họ font, cỡ chữ, khoảng cách, bo góc và bóng đổ được viết thẳng trong từng component, nên có nhiều mức gần giống nhau.

## 1. Typography

### Font

Khai báo ở [globals.css](../app/globals.css), đóng gói trong app qua `@fontsource-variable`.

| Token | Họ font | Dùng cho |
|---|---|---|
| `--font-sans` | Inter, Noto Sans JP, system-ui | Toàn bộ giao diện |
| `--font-jp` | Noto Sans JP, Hiragino Sans, Yu Gothic | Chữ Nhật lớn (`font-jp`, 41 chỗ) |

### Cỡ chữ

481 lượt dùng, 24 giá trị khác nhau.

| Vai trò thường gặp | Cỡ (px) | Số lần |
|---|---|---|
| Ghi chú, nhãn nhỏ | 10, 11, 12 | 2, 33, 59 |
| Nội dung phụ | 13 | 72 |
| Nội dung chính | 14, 15, 16 | 97 (`text-sm`), 50, 33 |
| Tiêu đề mục | 18, 20 | 20, 24 |
| Tiêu đề trang | 22, 24, 26; 30 trên màn rộng | 16, 26, 10, 10 |
| Chữ trưng bày | 28–96 | ít |

### Tiêu đề

`h1` có ít nhất 7 kiểu, từ `text-xl` đến `text-[26px]`, khi thì `semibold` khi thì `bold`, có nơi phóng lên 30px từ `md`. `h2` chủ yếu 18, 20, 16 và 15px.

### Độ đậm, giãn dòng, giãn chữ

| Thuộc tính | Đang dùng |
|---|---|
| Độ đậm | `semibold` 182, `bold` 29, `medium` 25, `normal` 1 |
| Giãn dòng | `normal` 40, `relaxed` 37, `tight` 18, `snug` 7; thêm 8 giá trị lẻ từ 1.1 đến 2 |
| Giãn chữ | `0.08em` cho nhãn in hoa nhỏ (11); vài giá trị lẻ khác |

## 2. Spacing và bố cục

- **Thang:** bước 4px của Tailwind, có dùng nửa bước (2, 6, 10, 14px).
- **`gap` hay dùng:** 12px (71), 8px (52), 16px (39), 10px (33).
- **Đệm ngang:** chủ yếu 16px (`px-4`) và 20px (`px-5`).
- **Bề rộng nội dung:** khoảng 20 mức `max-w`; phổ biến nhất 560px (17), 480px (11), 720px (7).
- **Điểm ngắt:** `md` 768px (220 lượt), `lg` 1024px (53), `sm` gần như không dùng.
- **Vùng chạm:** quy ước yêu cầu tối thiểu 44px ([conventions.md](./conventions.md)). Nút phổ biến cao 44–54px. Có phần tử cao 32–40px, chưa kiểm chúng có phải vùng bấm không.

## 3. Radius

227 lượt, 17 biến thể.

| Giá trị | Số lần | Thường dùng cho |
|---|---|---|
| 16px (`2xl`) | 55 | Thẻ, ô đáp án |
| Tròn hẳn (`full`) | 53 | Chip, avatar, thanh tiến độ |
| 12px (`xl`) | 29 | Nút lớn, ô nhập |
| 20px | 24 | Thẻ lớn |
| 14px / 10px / 18px | 16 / 15 / 12 | Toast, nút vừa, hộp thông báo |
| 24–32px | 14 | Hộp thoại, khối lớn |
| 3–6px | 7 | Vạch chỉ báo, ô nhỏ |

## 4. Elevation

Giao diện gần như phẳng: phân tầng bằng viền và màu nền.

| Thành phần | Hiện trạng |
|---|---|
| Bóng nổi | Toast và banner lỗi đồng bộ (`0 6px 18px`), núm công tắc (`0 1px 3px`), đều dùng `--overlay-shadow` |
| Bóng trang trí | Viền trong của biển hiệu (`--sign-frame`) |
| Lớp phủ | `--overlay-scrim` sau hộp thoại |
| Viền | `border` 1px là chính; 1.5px và 2px cho ô nhập, lựa chọn |
| Thứ tự lớp | `z-10`, `z-20`, `z-40`, `z-50`, chưa đặt tên |

Chỉ màu của bóng và lớp phủ là token (xem [color-system.md](./color-system.md)); độ lệch và độ nhòe viết thẳng.

## 5. Vấn đề

1. **Cỡ chữ viết bằng px** (khoảng 45% lượt dùng, ví dụ `text-[13px]`) không phóng theo cỡ chữ người dùng đặt trong trình duyệt.
2. **Nhiều mức sát nhau:** 13/14/15px; radius 10/12/14/16/18/20px.
3. **Tiêu đề không thống nhất.**
4. **Không có gì chặn giá trị lẻ mới.**

## 6. Đề xuất (chưa thực hiện)

Làm theo thứ tự:

1. Đổi cỡ chữ px sang `rem`.
2. Chốt thang chữ khoảng 7 mức (cỡ kèm giãn dòng) và radius 4–5 mức.
3. Đặt token trong `design-system/tokens/` (`typography.css`, `radius.css`, `elevation.css`).
4. Tạo component hoặc class tiêu đề dùng chung.
5. Thêm test chặn giá trị tùy ý, tương tự `lib/design/colors.test.ts`.

Bước 2 làm đổi hình thức trên nhiều màn hình, nên cần chụp so sánh trước và sau.
