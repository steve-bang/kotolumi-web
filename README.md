# BoostJuku Web

Thiết kế UI/UX cho BoostJuku, website học tiếng Nhật miễn phí (từ số 0 đến JLPT N5) cho người Việt.

- `design/canvas/`: các màn hình (`*.dc.html`) và `canvas.json` (vị trí các bảng vẽ trên canvas thiết kế).
- `design/generators/`: script Python sinh các màn hình, kèm logo trong `assets/`.

## Tính năng hiện có

- Học Hiragana, Katakana và từ vựng theo lộ trình (137 bài, 99 bài có bài giảng), ôn tập theo hộp Leitner, Luyện tập, Hành trình và thành tựu.
- Điểm và cấp: cấp n lên n+1 tốn `100 + 20 × (n − 1)` điểm, 5 danh hiệu (Tân binh, Lữ khách, Kiếm khách, Cao thủ, Samurai), hộp thoại lên cấp. Các con số chỉnh bằng Remote Config (`points.level_base`, `points.level_step`, `level.title_starts`).
- Khách dùng ngay không cần đăng ký, đăng nhập Google để giữ tiến độ; sao lưu, khôi phục, xóa dữ liệu.
- Nội dung đời thường (biển hiệu, thực đơn, tên ga) đang ẩn sau cờ `feature.real_life` chờ người rành tiếng Nhật rà soát.

Việc đã làm và việc sắp tới: [docs/implementation-plan.md](docs/implementation-plan.md) (mục 9 là các tính năng F1–F9).

Các con số trong thiết kế (thời gian toast, ngưỡng, số lần thử...) chỉ là giá trị mặc định, khi code hãy đọc từ cấu hình.

## Phát triển

```bash
npm install
cp .env.example .env.local   # điền cấu hình Firebase, hoặc đặt NEXT_PUBLIC_USE_EMULATOR=true
npm run emulators            # Firebase Emulator (Auth + Firestore)
npm run dev
```

Kiểm tra: `npm run lint && npm run typecheck && npm test && npm run test:rules && npm run test:e2e`.
Nội dung bài học nằm ở `content/lessons/*.json`, được kiểm tra và đóng gói bởi `npm run content:build` (tự chạy trước `dev` và `build`).
Quy ước và cấu trúc thư mục: [docs/conventions.md](docs/conventions.md). Kế hoạch: [docs/implementation-plan.md](docs/implementation-plan.md). Soạn bài giảng: [docs/lecture-authoring.md](docs/lecture-authoring.md). Deploy: [docs/deployment.md](docs/deployment.md). Màu: [docs/color-system.md](docs/color-system.md).
