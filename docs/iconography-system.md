# Iconography System v1.0

Nguồn chuẩn cho icon của BoostJuku. Mã nguồn: [`components/ui/icon.tsx`](../components/ui/icon.tsx). Test chặn: `lib/design/icons.test.ts`.

## Quy định

| Thuộc tính | Giá trị |
| --- | --- |
| Thư viện | Lucide (`lucide-react`), kiểu outline, đầu và góc nét bo tròn, không tô đặc |
| Cỡ | 12, 16, 20 (mặc định), 24, 32, 40, 48 px |
| Độ dày nét | 1.8 px. `bold` (2.5 px) chỉ cho dấu tích và dấu X rất nhỏ |
| Màu | Ăn theo màu chữ (`currentColor`); muốn đổi thì dùng class token |

```tsx
<Icon name="close" />
<Icon name="success" size={24} className="text-success" />
<Icon name="check" size={12} bold label={vi.common.done} />
```

- Không viết `<svg>` trong `app/`, `components/`, `features/`.
- Chỉ `components/ui/icon.tsx` được import `lucide-react`.
- Không dùng `✓ ✔ ✗ ✘ ‹ ›` hay emoji làm icon.
- Không trộn thư viện icon khác.

## Khi nào dùng cỡ nào

| Cỡ | Dùng cho |
| --- | --- |
| 12 | Chú thích trong dòng, nhãn đúng/sai dưới đáp án |
| 16 | Nút nhỏ, ô nhập, huy hiệu, dòng danh sách |
| 20 | Nút, thanh bên, rail, nút quay lại và đóng, thông báo |
| 24 | Thanh điều hướng dưới, khung phản hồi quiz |
| 32 | Trạng thái rỗng, màn kết quả |
| 48 | Mũi tên trên biển chỉ dẫn |

Icon không tự co trong flex (`flex-none` có sẵn). Đổi cỡ icon không được làm nhỏ vùng chạm: nút chứa icon tối thiểu 44 px.

## Danh mục đang dùng

Đặt tên theo **chức năng**, một chức năng chỉ có một hình.

| `name` | Lucide | Chức năng |
| --- | --- | --- |
| `home` | `House` | Trang chủ |
| `learn` | `BookOpen` | Học, lộ trình |
| `practice` | `Pencil` | Luyện tập |
| `review` | `RefreshCcw` | Ôn tập |
| `progress` | `ChartNoAxesColumnIncreasing` | Hành trình, tiến độ |
| `settings` | `Settings` | Cài đặt |
| `account` | `CircleUserRound` | Tài khoản (lối vào trên mobile) |
| `back` | `ArrowLeft` | Quay lại (mũi tên quay lại duy nhất) |
| `arrowRight` | `ArrowRight` | Đi tiếp, chỉ hướng |
| `chevron`, `chevronDown` | `ChevronRight`, `ChevronDown` | Dòng danh sách, xổ xuống |
| `close` | `X` | Đóng, nhãn "Bạn chọn" sai |
| `speak` | `AudioLines` | Phát âm |
| `play` | `Play` | Bài có thể học |
| `streak` | `Flame` | Chuỗi ngày |
| `achievement` | `Trophy` | Thành quả, lời chúc mừng |
| `success`, `error` | `CircleCheck`, `CircleX` | Kết quả trả lời |
| `check` | `Check` | Đã xong, đã chọn |
| `lock` | `Lock` | Chưa mở |
| `clock` | `Clock` | Thời gian, chờ |
| `info`, `alert` | `Info`, `TriangleAlert` | Thông tin, cảnh báo |
| `offline` | `WifiOff` | Mất mạng |
| `search` | `Search` | Tìm, không tìm thấy |
| `refresh` | `RefreshCw` | Đồng bộ, tải lại |
| `eye`, `eyeOff` | `Eye`, `EyeOff` | Hiện, ẩn mật khẩu |
| `mail`, `file` | `Mail`, `File` | Email, tệp |
| `download`, `upload` | `Download`, `Upload` | Tải xuống, tải lên |
| `copy` | `Copy` | Sao chép |

## Màu

Không có token `icon-*` riêng; dùng class sẵn có của [Color System](./color-system.md).

| Vai trò | Class |
| --- | --- |
| Chính | `text-foreground` |
| Phụ | `text-muted-foreground` |
| Ít quan trọng | `text-tertiary-foreground` |
| Vô hiệu | `text-disabled-foreground` |
| Thương hiệu | `text-brand-foreground` |
| Thành công, cảnh báo, lỗi, thông tin | `text-success`, `text-warning`, `text-error`, `text-info` |
| Thưởng (XP, streak) | `text-achievement` |

Nút chỉ có icon: mặc định phụ, hover chính (`text-muted-foreground hover:text-foreground`), và luôn có `aria-label`. Điều hướng dùng các token `nav-*`.

## Thêm icon mới

1. Kiểm tra bảng trên xem chức năng đã có hình chưa.
2. Thêm một dòng vào `ICONS` trong `icon.tsx` (chỉ icon thật sự dùng, để bundle nhỏ).
3. Cập nhật bảng danh mục.

## Ngoại lệ

- Logo và icon app là ảnh trong `public/brand/`.
- Nút Google hiện dùng chữ "G" vì Lucide không có logo thương hiệu.
