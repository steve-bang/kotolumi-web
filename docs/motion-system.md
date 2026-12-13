# Motion & Animation System v1.0

Nguồn chuẩn cho chuyển động của BoostJuku. Token và keyframe: [`design-system/tokens/motion.css`](../design-system/tokens/motion.css). Test chặn: `lib/design/motion.test.ts`.

## Nguyên tắc

Chuyển động chỉ để: phản hồi thao tác, báo thay đổi trạng thái, nối hai nội dung, khích lệ khi hoàn thành, hướng sự chú ý. Nhẹ và ngắn; không rung, không nảy, không pháo hoa. Trả lời sai không bị "phạt" bằng hiệu ứng.

## Thời lượng

| Token | ms | Dùng cho |
| --- | --- | --- |
| `--motion-instant` | 0 | Tắt chuyển động |
| `--motion-fast` | 120 | Hover, focus, nhấn (mặc định của mọi `transition-*`) |
| `--motion-exit` | 150 | Đóng hộp thoại, toast |
| `--motion-normal` | 200 | Nút, thẻ, công tắc, đổi nội dung |
| `--motion-entrance` | 250 | Mở hộp thoại, toast, FAQ |
| `--motion-moderate` | 300 | Lật flashcard |
| `--motion-slow` | 400 | Huy hiệu streak |
| `--motion-slower` | 500 | Thanh tiến độ |
| `--motion-emphasis` | 700 | Ăn mừng (mức tối đa) |
| `--motion-pulse` | 1500 | Một chu kỳ skeleton |

Đây là token thiết kế, không phải cấu hình: không đưa vào Remote Config. Thời gian tự đóng toast vẫn là `ui.toast_duration_ms`.

## Easing, khoảng cách, tỉ lệ

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Đổi trạng thái |
| `ease-enter` | `cubic-bezier(0, 0, 0.2, 1)` | Xuất hiện |
| `ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Biến mất |
| `ease-emphasized` | `cubic-bezier(0.2, 0, 0, 1)` | Tiến độ, phản hồi |
| `ease-linear` | `linear` | Chạy liên tục |
| `--motion-distance-sm/md/lg` | 4 / 8 / 16 px | Trượt, tối đa 16 px |
| `--motion-scale-pressed`, `-card-pressed` | 0.98 / 0.99 | Nhấn nút, nhấn thẻ |
| `--motion-scale-enter` | 0.96 | Phóng vào |

## Animation có sẵn

| Class | Dùng cho |
| --- | --- |
| `animate-fade-in` | Nội dung xuất hiện nhẹ |
| `animate-fade-slide-up` | Toast, trạng thái rỗng |
| `animate-sheet-in` | Bottom sheet |
| `animate-scale-in` | Hộp thoại (màn rộng), khung phản hồi |
| `animate-step-in` | Bước, câu, chữ mới |
| `animate-flip-in` | Mặt sau flashcard |
| `animate-streak-pulse` | Huy hiệu streak (1 → 1.05 → 1, một lần) |
| `animate-skeleton` | Khung chờ (chỉ khi đang tải) |
| `animate-fade-out` | Đóng hộp thoại, toast |

Cách dùng thời lượng trong class: `duration-(--motion-normal)`. Không viết `duration-300`, `delay-100`, `ease-[…]` hay `@keyframes` ngoài `motion.css`.

## Đang áp dụng

| Nơi | Chuyển động |
| --- | --- |
| Nút | đổi màu 200ms, nhấn 0.98 |
| Thẻ bấm được (`PRESSABLE_CARD` trong `components/ui/pressable.ts`) | viền 200ms, nhấn 0.99 |
| Ô nhập, công tắc | viền 120ms; nút công tắc trượt 200ms |
| Hộp thoại, sheet (`use-dialog-motion.ts`) | vào 250ms, ra 150ms |
| Toast | vào 250ms, ra 150ms |
| Thanh tiến độ, thanh bước | 500ms, không chạy lại khi mở trang |
| FAQ trang chủ (`.motion-disclosure`) | mở theo chiều cao; trình duyệt chưa hỗ trợ thì mở ngay |
| Quiz, luyện tập | khung đúng/sai fade + scale |
| Bài học | nội dung mới fade + trượt ngang (không fade out nội dung cũ) |
| Ôn tập | chạm thẻ hoặc bấm nút để lật |
| Hoàn thành bài | dấu tích hiện dần, streak phóng một lần |

## Quy chuẩn cho phần chưa có

Khi thêm các component sau thì theo bảng này.

| Component | Chuyển động |
| --- | --- |
| Tooltip, Dropdown | `animate-fade-slide-up`, 200ms |
| Tabs | vạch chỉ trượt 200ms |
| XP | đếm số 300ms, chỉ khi giá trị tăng; JS phải tự kiểm tra `prefers-reduced-motion` |
| Thành tích mới | `animate-scale-in` 300ms, chỉ lúc vừa đạt |

## Lưu ý khi viết

- Hiệu ứng xuất hiện chỉ khai báo điểm bắt đầu, không để lại `transform` (phần tử `position: fixed` bên trong sẽ lệch).
- Chỉ gắn `key` cho phần nội dung cần chạy lại, không remount nút đang giữ focus.
- Ưu tiên `transform` và `opacity`; không animate hàng loạt phần tử trong danh sách.
- `prefers-reduced-motion` được xử lý chung trong `app/globals.css`. Chuyển động viết bằng JavaScript phải tự kiểm tra.
- Không thêm thư viện animation khi CSS làm được.
