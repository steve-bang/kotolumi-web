# BoostJuku – Stack và kiến trúc triển khai (MVP)

Bản tóm tắt bằng Markdown. Bản đầy đủ nằm trong Docs của Claude. Mô hình dữ liệu và rules xem [firebase-architecture.md](./firebase-architecture.md). Quy ước xem [conventions.md](./conventions.md).

Mục tiêu: ra MVP nhanh, chi phí gần như bằng 0, đủ gọn để một người bảo trì, có đường nâng cấp rõ ràng.

## 1. Nguyên tắc

- **Client-first.** Ứng dụng học chạy ở trình duyệt, đọc ghi Firestore trực tiếp với offline persistence. Máy chủ chỉ có khi thật sự cần. *(Đang có đề xuất đổi sang API server của Next.js: xem [api-server-plan.md](./api-server-plan.md).)*
- **Một repo, một ứng dụng.** Không monorepo ở MVP.
- **Không hard-code.** Mọi ngưỡng, thời gian, giới hạn lấy từ Remote Config, có giá trị mặc định trong code.
- **Chưa làm sớm:** Cloud Functions, Cloud Storage, đa ngôn ngữ, PWA đầy đủ, FSRS.
- Mỗi thứ bỏ đi đều có chỗ cắm lại (mục 6).

## 2. Stack

| Lớp | Lựa chọn | Ghi chú |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Build tĩnh (`output: 'export'`) ở MVP |
| Giao diện | Tailwind CSS + shadcn/ui | Chỉ lấy thành phần cần: Button, Input, Dialog, Switch, Toast, Tabs |
| Xác thực | Firebase Auth | Anonymous, Email/Mật khẩu, Google |
| Dữ liệu | Cloud Firestore (offline persistence) | |
| Cấu hình | Firebase Remote Config | Mặc định trong `lib/config` |
| Hosting | Firebase Hosting (gói Spark) | CDN, HTTPS, kênh preview cho mỗi PR |
| Kiểm tra dữ liệu | Zod | Dùng chung cho form, import/export, repo |
| Trạng thái giao diện | Zustand | Dữ liệu học lấy từ `onSnapshot` |
| Ôn tập | Hộp Leitner tự viết | Trường `algo` cho phép nâng lên FSRS sau |
| Test | Vitest, Firebase Emulator (rules test), Playwright smoke | |
| CI/CD | GitHub Actions | Lint, test, deploy preview/production |
| Giám sát | Firebase Analytics; Sentry (gói miễn phí, tùy chọn) | |

## 3. Luồng chính

- **Khởi động:** kiểm tra Auth; chưa có người dùng thì `signInAnonymously()`; tải `manifest.json` nội dung, so phiên bản; đọc `users/{uid}`, chưa có thì tạo hồ sơ mặc định.
- **Học một bài:** mỗi bước ghi `progress/{lessonCode}`; xong bài ghi `days/{ngày}` và cập nhật `items/{code}` cho các chữ vừa học.
- **Ôn tập:** truy vấn `items` có `dueAt <= now` sắp theo `dueAt`, giới hạn số mục; mỗi câu cập nhật một tài liệu `items`; cuối phiên ghi một tài liệu `sessions/{id}`.
- **Đăng ký từ khách:** `linkWithCredential` giữ nguyên `uid`, dữ liệu không phải chuyển.
- **Đăng nhập Google khi đã có tài khoản:** gặp `credential-already-in-use` thì hiện hộp thoại chọn đăng nhập (bỏ dữ liệu khách) hoặc ở lại làm khách. Gộp dữ liệu là việc của giai đoạn sau.
- **Xóa tài khoản:** xác nhận lại mật khẩu, client xóa dữ liệu theo lô, rồi `deleteUser`.
- **Xuất và nhập:** xuất JSON có `schemaVersion` và checksum; nhập kiểm tra bằng Zod, có xem trước và báo lỗi rõ ràng.

## 4. Cấu hình (Remote Config)

| Khóa | Mặc định | Dùng ở |
|---|---|---|
| `practice.min_learned_chars` | 5 | Màn luyện tập rỗng |
| `review.first_interval_hours` | 24 | Lịch ôn đầu tiên |
| `review.leitner_intervals_days` | [1, 3, 7, 14, 30] | Hộp Leitner |
| `review.session_size` | 20 | Số mục mỗi phiên ôn |
| `ui.toast_duration_ms` | 4000 | Toast |
| `auth.resend_cooldown_seconds` | 60 | Nút gửi lại email |
| `account.deletion_grace_days` | 7 | Hạn chờ xóa (khi có Function) |
| `streak.freeze_per_week` | 1 | Cho phép bỏ một ngày |
| `feature.placement_test` | false | Bài kiểm tra xếp trình độ (đã hoãn) |
| `feature.real_life` | false | Nội dung đời thường. Tắt cho đến khi người rành tiếng Nhật rà soát xong |
| `real_life.unlock_all` | false | Mở mọi nhóm đời thường, bỏ qua quy tắc mở khóa theo Phase |

## 5. Chi phí

- MVP trên gói Spark là $0: Auth, Firestore trong hạn mức miễn phí mỗi ngày, Hosting, Remote Config.
- Giữ trong hạn mức: gom câu trả lời vào `sessions`, truy vấn có `limit`, bật offline persistence để đọc lại từ cache.
- Không dùng Cloud Storage ở MVP (dự án mới có thể yêu cầu gói Blaze).
- Khi chuyển sang Blaze (cần Function, API hoặc vượt hạn mức): đặt cảnh báo ngân sách ngay ngày đầu.

## 6. Đường nâng cấp

| Khi cần | Làm thế nào |
|---|---|
| Nhắc học đẩy, email tóm tắt tuần | Thêm Cloud Functions (Blaze) và FCM |
| Gộp dữ liệu khách vào tài khoản có sẵn | Function `mergeAccounts` |
| API riêng, session cookie, SSR | Bỏ `output: 'export'`, chuyển sang Firebase App Hosting hoặc Vercel, thêm Route Handlers với Admin SDK |
| Thuật toán ôn tập tốt hơn | Thêm FSRS (`ts-fsrs`), đổi `algo`, tính lại `items` từ `sessions` |
| Tiếng Anh, đa ngôn ngữ | Thêm `next-intl`, bổ sung khóa ngôn ngữ trong nội dung |
| Dùng offline mạnh hơn | Thêm Serwist (service worker) |
| Trang quản trị nội dung | Chuyển nội dung sang Firestore, thêm custom claim `admin` |
| Báo cáo, phân tích | Stream Firestore sang BigQuery hoặc Google Analytics |
| Nhiều ứng dụng | Tách monorepo (pnpm + Turborepo), đưa `lib/srs`, `lib/streak` thành package |

## 7. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Chi phí Firestore vượt dự kiến | Gom ghi, giới hạn truy vấn, cảnh báo ngân sách, đo số lượt đọc ghi mỗi phiên từ Giai đoạn 3 |
| Tài khoản khách tích tụ | Dọn tự động hoặc Function dọn sau này; đo số lượng từ đầu |
| Mất dữ liệu khách khi xóa dữ liệu trình duyệt | Nhắc tạo tài khoản, có nút xuất tệp |
| Nội dung tiếng Nhật sai | Nhờ người rành tiếng Nhật rà soát trước khi ra mắt |
| Khóa vào Firebase | Mọi truy cập qua `lib/repo`; logic ôn tập và chuỗi ngày là hàm thuần |
| Rules sai làm lộ dữ liệu | Rules test bắt buộc trong CI, mặc định từ chối |

## 8. Việc cần chốt

- Hộp Leitner ở MVP hay làm FSRS luôn?
- Nhắc học qua thông báo đẩy ngay ở MVP, hay chỉ lịch .ics?
- Tên miền và thương hiệu email gửi từ Auth.
- Ai rà soát nội dung tiếng Nhật.
