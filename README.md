# BoostJuku Web

Thiết kế UI/UX cho BoostJuku, website học tiếng Nhật miễn phí (từ số 0 đến JLPT N5) cho người Việt.

- `design/canvas/`: các màn hình (`*.dc.html`) và `canvas.json` (vị trí các bảng vẽ trên canvas thiết kế).
- `design/generators/`: script Python sinh các màn hình, kèm logo trong `assets/`.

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
Quy ước và cấu trúc thư mục: [docs/conventions.md](docs/conventions.md). Kế hoạch: [docs/implementation-plan.md](docs/implementation-plan.md).
