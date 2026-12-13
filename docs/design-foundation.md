# BoostJuku Design Foundation v1.0

Quy chuẩn về chữ, khoảng cách, bo góc và độ nổi. Đây là nguồn chuẩn cho bốn mảng này, ưu tiên hơn các màn hình trong `design/canvas/`. Màu xem [color-system.md](./color-system.md), icon xem [iconography-system.md](./iconography-system.md), chuyển động xem [motion-system.md](./motion-system.md).

Token nằm trong `design-system/tokens/`. `lib/design/foundation.test.ts` chặn giá trị nằm ngoài quy chuẩn.

## 1. Nguyên tắc

Ưu tiên dễ đọc; khoảng cách có quy luật; hình khối mềm vừa phải; nội dung học là trung tâm; ít bóng đổ.

## 2. Typography (`typography.css`)

Inter cho giao diện, Noto Sans JP cho tiếng Nhật (`font-jp`, hoặc tự động với `lang="ja"`). Cả hai tự host qua `@fontsource-variable`. Chỉ dùng độ đậm 400, 500, 600, 700.

Một màn hình chỉ viết **vai trò**, không viết cỡ. Vai trò đã gồm cỡ, giãn dòng và độ đậm.

| Class | Desktop ≥1024 | Tablet ≥640 | Mobile | Đậm | Giãn dòng | Dùng cho |
|---|---|---|---|---|---|---|
| `text-display` | 40 | 36 | 32 | 700 | 1.15 | Số liệu lớn |
| `text-h1` | 32 | 30 | 28 | 700 | 1.2 | Tiêu đề trang |
| `text-h2` | 28 | 26 | 24 | 600 | 1.25 | Mục lớn trên landing, số thống kê |
| `text-h3` | 24 | 22 | 22 | 600 | 1.3 | Tiêu đề bước học |
| `text-h4` | 20 | 20 | 18 | 600 | 1.35 | Tiêu đề hộp thoại, câu hỏi, romaji |
| `text-h5` | 18 | 18 | 18 | 600 | 1.4 | Tiêu đề thẻ |
| `text-body-lg` | 18 | 18 | 17 | 400 | 1.6 | Đoạn dẫn |
| `text-body` | 16 | 16 | 16 | 400 | 1.6 | Nội dung chính |
| `text-body-sm` | 14 | 14 | 14 | 400 | 1.5 | Nội dung phụ |
| `text-caption` | 12 | 12 | 12 | 400 | 1.5 | Ghi chú |
| `text-label` | 14 | 14 | 14 | 600 | 1.3 | Nút, nhãn |
| `text-overline` | 11 | 11 | 11 | 600 | 1.4 | Nhãn in hoa nhỏ, thanh điều hướng |

Cỡ khai báo bằng `rem`, nên phóng theo cỡ chữ người dùng đặt trong trình duyệt.

### Chữ Nhật được học (`text-glyph-*`)

Chữ đang là đối tượng học dùng cỡ riêng, lớn hơn thang chữ, để nhìn rõ từng nét. `lib/utils/glyph-size.ts` chọn cỡ theo độ dài từ.

| Token | Cỡ (px) | Đổi ở 768px thành |
|---|---|---|
| `glyph-hero-1..5` (thẻ học) | 96, 64, 48, 36, 26 | 120, 80, 60, 44, 36 |
| `glyph-card-1..5` (thẻ ôn) | 112, 72, 52, 38, 28 | 96, 64, 48, 34, 28 |
| `glyph-tile-1..5` (ô đáp án) | 48, 30, 24, 20, 18 | — |
| `glyph-focus`, `glyph-chip` | 96, 28 | — |
| `glyph-sign`, `glyph-sign-sm` (biển, thực đơn) | 40–64, 44 | — |

Ví dụ câu, nghĩa và bản dịch dùng thang chữ thường.

## 3. Spacing và layout (`spacing.css`, `layout.css`)

Nền 4px. Các bước được dùng: 0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96 (class Tailwind `0 1 2 3 4 5 6 8 10 12 16 20 24`). Thêm 2px (`0.5`) và 10px cho đệm ngang của badge (`px-2.5` cùng `rounded-full`).

| Thuộc tính | Desktop | Tablet | Mobile | Cách viết |
|---|---|---|---|---|
| Lề trang | 32 | 24 | 16 | `p-4 sm:p-6 lg:p-8` |
| Khoảng giữa các thẻ | 24 | 20 | 16 | `gap-4 sm:gap-5 lg:gap-6` |
| Đệm thẻ | 24 | 24 | 16 | `CARD` (`components/ui/card.ts`) |

| Bề rộng nội dung | Class | Dùng cho |
|---|---|---|
| 480px | `max-w-form` | Form, hộp thoại, màn hình quyết định |
| 680px | `max-w-reading` | Một cột: trang chủ, ôn tập, câu hỏi, trang pháp lý |
| 800px | `max-w-lesson` | Bài học |
| 1200px | `max-w-dashboard` | Màn hình nhiều cột |

Breakpoint: chữ, lề và khoảng cách đổi ở 640px (`sm:`) và 1024px (`lg:`). Thanh điều hướng đổi từ đáy sang cột dọc ở 768px (`md:`) và sang sidebar 240px ở 1024px. Viết theo mobile-first.

## 4. Radius (`radius.css`)

Tên khác với mặc định của Tailwind (`rounded-xl` ở đây là 16px).

| Class | Giá trị | Dùng cho |
|---|---|---|
| `rounded-xs` | 4px | Checkbox |
| `rounded-sm` | 6px | — |
| `rounded-md` | 8px | Nút, ô nhập, tooltip |
| `rounded-lg` | 12px | Dropdown, hộp nhỏ, ô biểu tượng |
| `rounded-xl` | 16px | Thẻ, thẻ học |
| `rounded-2xl` | 20px | Hộp thoại, bottom sheet |
| `rounded-3xl` | 24px | Hộp thoại lớn |
| `rounded-full` | Tròn | Badge, chip, avatar, thanh tiến độ |

## 5. Elevation (`elevation.css`)

Viền là cách phân tách chính. Màu bóng là token `--overlay-elevation-1..4` (`semantic.css`), Dark Mode ghi đè nhẹ hơn (`themes.css`).

| Class | Bóng | Dùng cho |
|---|---|---|
| (không) | — | Thẻ thường |
| `shadow-1` | `0 1px 2px` | Thẻ bấm được, núm công tắc |
| `shadow-2` | `0 2px 8px` | Thẻ khi rê chuột, tooltip |
| `shadow-3` | `0 8px 24px` | Dropdown, popover, toast |
| `shadow-4` | `0 16px 40px` | Modal |

## 6. Component

| Component | Cao | Radius | Đệm ngang |
|---|---|---|---|
| Nút `sm` | 32 (vùng chạm 44) | 8 | 12 |
| Nút `md` | 44 | 8 | 16 |
| Nút `lg` | 48 | 8 | 20 |
| Ô nhập | 48 | 8 | 16 |

Biến thể nút: `primary`, `secondary`, `outline`, `danger`. Dùng `Button`, `ButtonLink` hoặc `buttonClass` thay vì viết tay.

## 7. Quy tắc khi phát triển

- Mọi giá trị lấy từ token; không viết `text-[15px]`, `rounded-[14px]`, `shadow-[...]` hay bước spacing lẻ.
- Dùng lại token trước khi thêm token mới. Thêm mới thì cập nhật tài liệu này, `TOKEN_NAMES` trong `lib/utils/cn.ts` (nếu là chữ hoặc bề rộng) và test.
- Vùng chạm tối thiểu 44px.
- Component chạy được ở cả Light và Dark, và không cuộn ngang ở 320px.

## 8. Khác với bản đặc tả gốc

| Đặc tả gốc | Trong app | Lý do |
|---|---|---|
| Tải font bằng Google Fonts | `@fontsource-variable` | App hoạt động offline |
| Token trong `src/design-system/`, có `colors.css` và `styles/` | `design-system/tokens/`, `primitives.css` | Giữ cấu trúc đã có |
| `--font-size-xs`, `--font-size-sm`… | Token theo vai trò | Tên trùng Tailwind nhưng khác giá trị |
| Tablet từ 640px | Điều hướng dọc vẫn từ 768px | 640–767px quá chật cho cột điều hướng |
| Nút MD cao 40px | 44px | Vùng chạm tối thiểu |
| Chữ Nhật 28–48px | Thẻ học và thẻ ôn lớn hơn | Đặc tả cho phép quy chuẩn riêng ở thẻ học |
| Khoảng cách chỉ là bội số 4px | Thêm 2px và 10px | Badge của đặc tả cần 10px |

Ngoại lệ hình khối (liệt kê trong test): núm công tắc, vùng an toàn của điện thoại, biển và thực đơn mô phỏng vật thật. `app/global-error.tsx` viết style trực tiếp vì có thể chạy khi thiếu stylesheet.

Đã khai báo nhưng chưa có nơi dùng: `--layout-header-height` (app chưa có header chung), dropdown, popover, tooltip.
