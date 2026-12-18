# BoostJuku – Color System Specification

Phiên bản **1.2.0**. Đây là nguồn chuẩn cho mọi quyết định về màu: thiết kế UI, frontend và Claude Code.

| Trạng thái triển khai | |
|---|---|
| Hệ token và Light Mode | Đã làm (đợt 1) |
| Dark Mode, chọn theme | Đã làm (đợt 2) |
| Logo, icon app, ảnh chia sẻ | Logo BoostJuku, màu `teal-700`; bản trắng cho Dark |
| `design/canvas/` | Còn màu cũ; về màu, tài liệu này thay thế canvas |

## 1. Định hướng

- Tính cách: Calm, Friendly, Modern, Encouraging. Phong cách: Minimal Education SaaS.
- Brand chính: Teal `#1CA0B1`, không thay bằng sắc khác.
- Theme: Light và Dark. Lần truy cập đầu theo cài đặt hệ thống; người dùng chọn được Light / Dark / System.
- Mục tiêu tiếp cận: WCAG 2.2 AA (xem các sai lệch ở mục 9).
- Màu hỗ trợ việc học, không cạnh tranh sự chú ý với nội dung.

## 2. Kiến trúc token

Primitive → Semantic → Component → UI. **Component không lấy màu trực tiếp từ bảng Primitive**, mà dùng token Semantic hoặc Component. Nhờ vậy đổi theme chỉ cần đổi ánh xạ Semantic.

| File trong `design-system/tokens/` | Nội dung |
|---|---|
| `primitives.css` | Bảng màu thô, không phụ thuộc theme |
| `semantic.css` | Ý nghĩa (nền, chữ, viền, hành động, trạng thái), giá trị Light |
| `components.css` | Ánh xạ cho button, card, input, badge, nav, lesson, gamification |
| `themes.css` | Ghi đè cho Dark: token Semantic và mọi Component token trỏ thẳng vào Primitive |
| `index.css` | Import các file trên và khai báo utility Tailwind (`@theme inline`) |

Giá trị hex chính xác của token nằm trong các file này. Bảng màu mặc định của Tailwind đã bị tắt (`--color-*: initial`), nên `bg-white` hay `text-slate-500` không có tác dụng. `lib/design/colors.test.ts` chặn mã hex trong màn hình và class màu không tồn tại.

### Tên utility

| Utility (`bg-`, `text-`, `border-`, ...) | Token |
|---|---|
| `background`, `surface`, `subtle`, `muted` | `--bg-canvas`, `--bg-surface`, `--bg-subtle`, `--bg-muted` |
| `brand`, `brand-subtle` | `--bg-brand`, `--bg-brand-subtle` |
| `foreground`, `muted-foreground`, `tertiary-foreground`, `disabled-foreground`, `inverse-foreground`, `brand-foreground` | `--text-primary`, `-secondary`, `-tertiary`, `-disabled`, `-inverse`, `-brand` |
| `border`, `border-strong`, `border-brand` | `--border-*` (class: `border-border`, `border-border-strong`, `border-border-brand`) |
| `primary`, `primary-hover`, `primary-pressed` | `--action-primary*` |
| `success`, `error`, `warning`, `info` (và `-bg`) | `--status-*` |
| `focus`, `scrim` | `--focus-ring`, `--overlay-scrim` |
| `progress`, `progress-track`, `correct`, `incorrect`, `xp`, `streak` | `--learning-*` |
| `button-*`, `card-*`, `input-*`, `badge-*`, `nav-*`, `lesson-*`, `achievement*`, `banner-*`, `sign-*` | Component token cùng tên |

## 3. Bảng màu Primitive

| Bậc | Teal | Amber | Slate |
|---|---|---|---|
| 0 | | | `#FFFFFF` |
| 50 | `#F2FCFD` | `#FFFBEB` | `#F8FAFC` |
| 100 | `#E0F7FA` | `#FEF3C7` | `#F1F5F9` |
| 200 | `#BDEEF5` | `#FDE68A` | `#E2E8F0` |
| 300 | `#8DE2ED` | `#FCD34D` | `#CBD5E1` |
| 400 | `#4AD1E2` | `#FBBF24` | `#94A3B8` |
| 500 | `#1CA0B1` | `#F59E0B` | `#64748B` |
| 600 | `#148A99` | `#D97706` | `#475569` |
| 700 | `#11727E` | `#B45309` | `#334155` |
| 800 | `#0F5861` | `#92400E` | `#1E293B` |
| 900 | `#0B4046` | `#78350F` | `#0F172A` |
| 950 | `#082C30` | | `#020617` |

Teal 500 là nhận diện; 700 cho CTA; 800 cho hover; 50–200 cho nền và trạng thái chọn; 900–950 cho bề mặt đậm. Amber dùng cho XP, streak, phần thưởng, thành tích. Status: Green, Red, Blue (bậc 50, 600, 700).

## 4. Token Semantic

| Token | Light | Dark |
|---|---|---|
| `bg-canvas` | `#F8FAFC` | `#0B1220` |
| `bg-surface` | `#FFFFFF` | `#111C2E` |
| `bg-subtle` | `#F1F5F9` | `#1E293B` |
| `bg-muted` | `#E2E8F0` | `#334155` |
| `bg-brand` | `#1CA0B1` | `#1CA0B1` |
| `bg-brand-subtle` | `#E0F7FA` | `#10343D` |
| `text-primary` | `#0F172A` | `#F8FAFC` |
| `text-secondary` | `#475569` | `#CBD5E1` |
| `text-tertiary` | `#64748B` | `#94A3B8` |
| `text-disabled` | `#94A3B8` | `#64748B` |
| `text-inverse` | `#FFFFFF` | `#0F172A` |
| `text-brand` | `#0F5861` | `#8DE2ED` |
| `border-default` | `#E2E8F0` | `#334155` |
| `border-strong` | `#CBD5E1` | `#475569` |
| `border-brand` | `#1CA0B1` | `#4AD1E2` |
| `action-primary` | `#11727E` | `#1CA0B1` |
| `action-primary-hover` | `#0F5861` | `#4AD1E2` |
| `action-primary-pressed` | `#0B4046` | `#148A99` |
| `focus-ring` | `#148A99` | `#4AD1E2` |
| `status-success` / `-bg` | `#047857` / `#ECFDF5` | `#34D399` / `#064E3B` |
| `status-error` / `-bg` | `#B91C1C` / `#FEF2F2` | `#F87171` / `#7F1D1D` |
| `status-warning` / `-bg` | `#B45309` / `#FFFBEB` | `#FBBF24` / `#78350F` |
| `status-info` / `-bg` | `#1D4ED8` / `#EFF6FF` | `#60A5FA` / `#1E3A8A` |
| `selection-bg` / `-text` | `#E0F7FA` / `#0B4046` | `#10343D` / `#BDEEF5` |
| `learning-progress-track` / `-fill` | `#E2E8F0` / `#1CA0B1` | `#334155` / `#4AD1E2` |

Dark không dùng đen tuyệt đối `#000000` làm nền.

## 5. Component

### Button

| Biến thể | Nền | Chữ | Viền |
|---|---|---|---|
| Primary | Brand action | Trắng | Không |
| Secondary | Surface | Primary | Default |
| Tertiary | Trong suốt | Brand | Không |
| Danger | Error | Trắng | Không |
| Ghost | Trong suốt | Secondary | Không |

Primary: mặc định `#11727E`, hover `#0F5861`, pressed `#0B4046`, focus có focus ring, disabled nền `#E2E8F0` và chữ mờ, loading giữ màu mặc định kèm spinner.

### Input

| Phần | Light | Dark |
|---|---|---|
| Nền / chữ | `#FFFFFF` / `#0F172A` | `#111C2E` / `#F8FAFC` |
| Placeholder | `#64748B` | `#94A3B8` |
| Viền / hover | `#CBD5E1` / `#94A3B8` | `#475569` / `#64748B` |
| Viền focus | `#148A99` | `#4AD1E2` |
| Viền lỗi | `#DC2626` | `#F87171` |
| Nền disabled | `#F1F5F9` | `#1E293B` |

### Card

Mặc định và interactive: nền surface, viền default. Hover chỉ đổi viền hoặc bóng nhẹ. Selected: nền Teal 50, viền Teal 500. Disabled: nền subtle. Không dùng nhiều màu nổi trên cùng một card.

### Badge

| Biến thể | Nền / chữ |
|---|---|
| Default | Slate 100 / Slate 700 |
| Brand | Teal 100 / Teal 800 |
| Success | Green 50 / Green 700 |
| Warning | Amber 50 / Amber 800 |
| Error | Red 50 / Red 700 |
| Info | Blue 50 / Blue 700 |

### Navigation

Mặc định Slate 500, hover Slate 800, icon đang chọn Teal 700, chữ đang chọn Teal 800 trên Teal 50, disabled Slate 400. Dark: active dùng Teal 300–400 trên `#10343D`.

## 6. Trải nghiệm học

- **Từ vựng:** chữ Nhật Slate 900, romaji Teal 700, nghĩa Slate 600, câu ví dụ Slate 800, từ được đánh dấu nền Teal 100.
- **Quiz:** Default `#64748B`, Selected `#11727E`, Correct `#059669`, Incorrect `#DC2626`. Luôn kèm icon hoặc chữ; không trình bày đáp án sai theo kiểu trừng phạt.
- **Bài học:** chưa bắt đầu và khóa Slate 400, học được Teal 500, đang học Teal 700, hoàn thành Green 600, đề xuất Amber 500.
- **Tiến độ:** track Slate 200, fill Teal 500, hoàn thành Success; XP và streak Amber 500.
- **Gamification:** XP `#F59E0B`, streak `#D97706`, thành tích `#B45309`, mục tiêu ngày và level `#1CA0B1`, thử thách xong `#059669`. Không dùng nhiều màu gamification cùng lúc.

## 7. Quy tắc dùng

- Ưu tiên nền trung tính; card màu surface.
- Một hành động chính nổi bật trên mỗi màn hình; Amber dùng hạn chế.
- Trạng thái dùng màu status; chữ ưu tiên Slate 700–900; viền nhẹ.
- Không gradient mặc định, không tô Teal cho mọi icon.
- Không dùng Teal 500 làm nền nút có chữ trắng (Light) hay làm màu chữ.
- Không dùng Slate 400 cho chữ nội dung trên nền trắng; không đặt `text-tertiary` trên `bg-subtle`.
- Không truyền thông tin chỉ bằng màu.

### Thêm màu mới

Kiểm tra theo thứ tự: primitive, semantic, component sẵn có. Chỉ thêm token khi thật sự cần, và cập nhật tài liệu này cùng lúc. Phiên bản: PATCH sửa giá trị, MINOR thêm palette hoặc token, MAJOR đổi cấu trúc.

## 8. Theme

- Mặc định theo hệ thống; người dùng chọn Sáng / Tối / Theo hệ thống ở trang Cài đặt.
- Lựa chọn lưu ở localStorage `kotolumi.theme`, theo từng thiết bị (không lưu Firestore).
- `data-theme` trên `<html>` được đặt bởi script trong `<head>` trước khi vẽ (`lib/theme/theme.ts`); `features/theme/theme-sync.tsx` theo dõi hệ thống và tab khác.
- Đổi theme không tải lại trang; meta `theme-color` là Teal ở Light, nền app ở Dark.
- Logo dùng file teal ở Light và file trắng ở Dark (`components/ui/brand-logo.tsx`). Biển hiệu, thực đơn và biển ga luôn giữ màu thật.
- `global-error.tsx` và `manifest.ts` chỉ có bản Light.

## 9. Quyết định và sai lệch

Giá trị đúng đặc tả được giữ, kể cả khi chưa đạt AA. Khi đặc tả gốc tự mâu thuẫn, khối CSS triển khai thắng bảng mô tả (ví dụ success `#047857` chứ không phải `#059669`; card selected Teal 50).

| Cặp chưa đạt | Tỉ lệ | Cần |
|---|---|---|
| Viền ô nhập Light (Slate 300 trên trắng) / Dark | 1.48 / 2.25 | 3 |
| Thanh tiến độ Teal 500 trên Slate 200 | 2.54 | 3 |
| Dark: chữ trắng trên nút Teal 500 / hover Teal 400 | 3.13 / 1.82 | 4.5 |
| Dark: chữ trắng trên nút danger `#F87171` | 2.77 | 4.5 |
| Dark: chữ nút disabled `#64748B` trên `#334155` | 2.18 | được miễn, nhưng khó đọc |
| Dark: error `#F87171` trên `#7F1D1D` | 3.62 | 4.5 |
| Dark: info `#60A5FA` trên `#1E3A8A` | 4.07 | 4.5 |

### Thêm trong 1.1.0

| Token | Lý do |
|---|---|
| `--overlay-scrim`, `--overlay-shadow` | Lớp phủ sau hộp thoại và bóng của toast, công tắc |
| `--banner-bg`, `-text`, `-muted` | Dải teal đậm trên trang landing |
| `--sign-*` | Biển hiệu đời thường mô phỏng biển thật Nhật Bản, không đổi theo theme |
| `--achievement-bg`, `-text`, `-border` | Nhãn và khung thành tích, streak |

### Danh hiệu (F2b)

Năm danh hiệu dùng lại token có sẵn, không thêm token mới: Tân binh `badge-default-*`, Lữ khách `badge-brand-*`, Kiếm khách `info` / `info-bg`, Cao thủ `banner-bg` / `banner-text`, Samurai `achievement-bg` / `-text` / `-border` (chỉ dành cho bậc cao nhất). Tên danh hiệu luôn được viết ra cùng icon nên màu không phải tín hiệu duy nhất. Kiếm khách ở Dark thừa hưởng mức 4.07 của info (xem bảng trên).

### Thêm trong 1.2.0

Đặc tả gốc không có giá trị Dark cho các mục sau; đã chọn từ bảng màu:

| Nhóm | Dark |
|---|---|
| Badge | default Slate 800 / 200; brand `#10343D` / Teal 200; warning chữ Amber 200 |
| Bài học | chưa học và khóa Slate 500; đang học Teal 300; hoàn thành Green 400 |
| Thành tích, streak | nền Amber 900, chữ Amber 200, viền Amber 800, icon Amber 400 |
| Navigation | chữ Slate 400, hover Slate 200, disabled Slate 600 |
| Lớp phủ, bóng | Slate 950 với độ trong 0.7 / 0.5 |

Thêm token `--sign-paper`, `--sign-ink` và các token `--sign-*` liên quan cho thực đơn, biển ga. `lib/design/contrast.test.ts` kiểm tra độ tương phản chữ của cả hai theme.

## 10. Checklist trước khi phát hành

- [ ] Light Mode đúng trên mọi màn hình ở mobile, tablet, desktop.
- [ ] Button, input, card, badge đủ trạng thái tương tác.
- [ ] Quiz đủ Default, Selected, Correct, Incorrect.
- [ ] Contrast đạt AA, trừ các cặp ở mục 9.
- [ ] Focus ring rõ khi dùng bàn phím.
- [ ] Dark Mode đúng trên mọi màn hình; đổi theme không tải lại, không nháy.
