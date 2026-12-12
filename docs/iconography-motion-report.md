# Báo cáo hiện trạng: Iconography và Motion

Ngày khảo sát: 2026-12-12. Đây là ảnh chụp hiện trạng và đề xuất, **chưa phải quy chuẩn**. Số liệu lấy từ việc đọc mã nguồn, chưa kiểm tra bằng mắt trên app đang chạy.

> Cập nhật 2026-12-12: các vấn đề dưới đây đã được xử lý, xem [iconography-system.md](./iconography-system.md) và [motion-system.md](./motion-system.md).

**Tóm tắt:** icon đã có nền tảng nhưng chưa gom về một mối, motion gần như chưa có hệ thống.

## 1. Iconography

### Đang dùng gì

- Không dùng thư viện icon ngoài. Icon là SVG tự vẽ theo design canvas.
- Cùng một phong cách: lưới 24×24, nét viền, đầu và góc nét bo tròn.
- Đa số ăn màu theo chữ (`currentColor`), số còn lại trỏ vào token, nên đổi theo Dark Mode được.

| Nguồn | Nội dung |
| --- | --- |
| [icon.tsx](../components/ui/icon.tsx) | Component `Icon` dùng chung, 17 icon: `back`, `chevron`, `arrowRight`, `check`, `close`, `alert`, `info`, `lock`, `search`, `clock`, `refresh`, `mail`, `file`, `download`, `upload`, `eye`, `eyeOff` |
| [nav-items.ts](../components/layout/nav-items.ts) | 6 icon điều hướng, vẽ qua `NavIcon` (nét 1.8) |
| SVG viết tay | 24 chỗ: 23 trong `features/`, 1 ở [audio-button.tsx](../components/jp/audio-button.tsx) |
| Ký tự chữ | `✓`, `✗`, `›` trong [vi.ts](../lib/copy/vi.ts), thanh bước học và vài màn khác |
| Thương hiệu | `mark.png`, `lockup.png`, có xử lý riêng cho Dark Mode. Icon app vẫn giữ màu xanh lá cũ theo [color-system.md](./color-system.md) |

### Vấn đề

1. **Vẽ lặp:** dấu X đóng và dấu tích được chép lại ở nhiều file dù `Icon` đã có `close` và `check`. Ổ khóa bị khai báo riêng hai lần.
2. **Không đồng nhất:** nút quay lại có hai hình mũi tên khác nhau.
3. **Không có thang chuẩn:** 13 cỡ (13 đến 44px) và 7 độ dày nét (1.8 đến 3.2).
4. **Lệch quy ước:** [conventions.md](./conventions.md) yêu cầu biểu tượng là SVG từ một thư viện thống nhất, nhưng app vẫn dùng `✓ ✗ ›` dạng chữ. Trình đọc màn hình có thể đọc cả các ký tự này.
5. **Nút Google** dùng chữ "G" trong vòng tròn, không phải logo chính thức. Cần đối chiếu với quy định thương hiệu của Google.
6. **File thừa:** `public/` còn 5 SVG mẫu của Next.js (`file`, `globe`, `next`, `vercel`, `window`) mà mã nguồn không tham chiếu.

## 2. Motion và Animation

### Đang dùng gì

Chỉ dùng CSS transition của Tailwind, với giá trị mặc định 150ms và `cubic-bezier(0.4, 0, 0.2, 1)`.

| Chuyển động | Ở đâu |
| --- | --- |
| Đổi màu | [button.tsx](../components/ui/button.tsx) |
| Đổi màu nền công tắc | [switch.tsx](../components/ui/switch.tsx) |
| Xoay mũi tên FAQ 180° | [landing-screen.tsx](../features/onboarding/components/landing-screen.tsx) |
| Tắt chuyển động khi bật "giảm chuyển động" | [globals.css](../app/globals.css), áp dụng toàn app |

Không có `@keyframes`, không có thư viện animation, không có token thời lượng hay easing. Khảo sát không thấy tài liệu nào quy định motion ngoài yêu cầu tôn trọng `prefers-reduced-motion`.

### Chỗ chưa có chuyển động

- Hộp thoại, bottom sheet và toast hiện ra, biến mất tức thì.
- Thanh tiến độ nhảy thẳng tới giá trị mới.
- Công tắc đổi màu mượt nhưng nút tròn bên trong thì nhảy.
- Khung chờ (skeleton) đứng yên.
- Phản hồi đúng/sai khi trả lời không có chuyển động.

## 3. Đề xuất

Làm theo thứ tự sau (chưa việc nào được thực hiện):

| Thứ tự | Việc | Lợi ích |
| --- | --- | --- |
| 1 | Gom toàn bộ SVG vào `Icon`, thống nhất mũi tên quay lại, thêm test chặn `<svg>` viết tay (giống test màu) | Đồng nhất, không lệch lại |
| 2 | Quy định thang cỡ (ví dụ 16 / 20 / 24 / 32) và 2 độ dày nét; thay ký tự `✓ ✗ ›` bằng icon | Gọn và dễ tiếp cận hơn |
| 3 | Thêm token motion (nhanh 150ms, vừa 200ms, chậm 300ms, 2 easing) và viết `docs/motion-system.md` | Có chuẩn trước khi thêm hiệu ứng |
| 4 | Thêm chuyển động cho sheet, toast, thanh tiến độ, công tắc và phản hồi đúng/sai, chỉ bằng CSS | App mượt hơn, không tăng thư viện |
