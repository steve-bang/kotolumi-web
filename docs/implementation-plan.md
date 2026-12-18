# BoostJuku – Kế hoạch implement end to end (MVP)

Bản tóm tắt bằng Markdown. Bản đầy đủ nằm trong Docs của Claude. Quy ước và cấu trúc thư mục nằm ở [conventions.md](./conventions.md).

Giả định: một lập trình viên chính (có Claude Code hỗ trợ), làm toàn thời gian. Làm bán thời gian thì nhân đôi thời lượng. Ước lượng chốt lại sau Giai đoạn 1.

## 1. Tổng quan

| Giai đoạn | Mục tiêu | Ước lượng | Cột mốc |
|---|---|---|---|
| 0 | Khung dự án, môi trường, CI | 3–5 ngày | Deploy preview chạy |
| 1 | Kiểm chứng rủi ro: khách, Firestore, offline | 4–5 ngày | M1: Walking skeleton |
| 2 | Học: onboarding, Home, Roadmap, bài học | 2–3 tuần | M2: Học trọn một bài |
| 3 | Ôn tập, luyện tập, động lực | 2 tuần | M3: Vòng lặp hằng ngày |
| 4 | Tài khoản, xuất nhập dữ liệu | 1,5–2 tuần | M4: Lưu tiến độ lâu dài |
| 5 | Nội dung đời thường | 1–1,5 tuần | M5: Đủ tính năng MVP |
| 6 | Hoàn thiện, QA, ra mắt | 2 tuần | M6: Ra mắt beta |
| 7 | Vận hành và cải tiến sau ra mắt | liên tục | Chỉ số và vòng phản hồi |

Tổng khoảng 10–13 tuần.

### Tình trạng hiện tại (2026-12-11)

| Giai đoạn | Tình trạng |
|---|---|
| 0, 1 | Xong. |
| 2, 3, 4 | Code xong. Hai vòng review trải nghiệm đã chạy ([review-findings.md](./review-findings.md)), phần lớn lỗi đã sửa. |
| 5 | Code xong, đang **ẩn** bằng cờ `feature.real_life` vì nội dung chưa được người rành tiếng Nhật rà soát. |
| 6 | **Chưa bắt đầu.** Đã có sẵn: trang 404 và màn lỗi chung, toast, dải báo lỗi lưu, hướng dẫn deploy ([deployment.md](./deployment.md)), kiểm thử phóng chữ 200% ở 320 px. Chưa có: trang công khai, Điều khoản và Chính sách, Lighthouse, ma trận trình duyệt, App Check, audio thu sẵn. |
| 7 | Chưa bắt đầu. |

Các tính năng được yêu cầu thêm ngày 2026-12-14 nằm ở [mục 9](#9-tính-năng-mới-yêu-cầu-2026-12-14).

Kiểm thử: 219 unit test, 77 e2e (Playwright + axe, màn hình điện thoại), rules test cho `users/{uid}` và các bộ sưu tập con (`progress`, `days`, `items`, `sessions`, `realLife`), lint và `tsc` sạch.

**Đường găng thật là nội dung, không phải code.** Phase 1 Hiragana đã có đủ 31 bài (102 chữ) nhưng do Claude soạn và **chưa được người rành tiếng Nhật rà soát** (bảng rà: [hiragana-review-sheet.md](./hiragana-review-sheet.md)). Katakana (Phase 2) cũng đã có 31 bài (102 chữ, [katakana-review-sheet.md](./katakana-review-sheet.md)), cùng hai bài trường âm ー và âm ngắt ッ (dạy qua từ vựng). Phase 3 có đủ 73 bài (hơn 450 từ, bảng rà: [vocabulary-review-sheet.md](./vocabulary-review-sheet.md)), toàn bộ chưa rà soát; Phase 4–7 chưa có bài nào; nội dung đời thường cũng là bản nháp chưa rà soát; phát âm dùng giọng đọc của trình duyệt.
 Nội dung học chạy song song, không nằm trên đường găng lập trình nhưng có thể thành đường găng thực tế nếu bị trễ.

## 2. Quy trình làm việc

- `main` luôn deploy được. Mỗi việc một nhánh `feat/...`, gộp qua PR, mỗi PR có kênh preview.
- **Definition of Done cho mỗi màn:** khớp thiết kế ở ba điểm ngắt, có đủ trạng thái (đang tải, rỗng, lỗi, offline), điều hướng được bằng bàn phím, qua axe, không giá trị hard-code (lấy từ Remote Config), có test cho logic.
- Claude Code sinh màn từ thiết kế và viết test; người review từng PR, đặc biệt phần rules và logic ghi dữ liệu.
- Mỗi giai đoạn là một milestone GitHub, mỗi mục là một issue.

## 3. Các giai đoạn

### Giai đoạn 0 – Khung dự án
- Tạo hai dự án Firebase `kotolumi-dev`, `kotolumi-prod`. Chọn vùng Firestore `asia-southeast1` (không đổi được).
- Khởi tạo Next.js (App Router, TypeScript), Tailwind, shadcn/ui, ESLint, Prettier. Đưa token màu, font, bo góc theo thiết kế.
- Cấu hình Firebase theo biến môi trường, Emulator Suite, rules và indexes ban đầu (mặc định từ chối).
- GitHub Actions: lint, type-check, unit test, rules test, build, deploy preview.
- `lib/config` với khóa Remote Config và giá trị mặc định.
- **Nghiệm thu:** PR có link preview, CI xanh, Emulator chạy cục bộ bằng một lệnh.

### Giai đoạn 1 – Kiểm chứng rủi ro (Walking skeleton)
- `signInAnonymously()` ở lần mở đầu tiên, giữ phiên sau khi tải lại.
- Tạo hồ sơ `users/{uid}` mặc định, lớp `lib/repo`.
- Phục vụ nội dung từ Hosting: `manifest.json`, so phiên bản, tải phần thay đổi.
- Một bài học tối giản ghi `progress` và `days`. Bật offline persistence và kiểm tra: tắt mạng, học, bật mạng, dữ liệu lên server.
- Rules test cho `users/{uid}`. Đo số lượt đọc ghi cho một bài học.
- **Nghiệm thu (M1):** học được một bài, tải lại vẫn còn tiến độ, học offline rồi đồng bộ, rules chặn đọc người khác, số lượt ghi trong dự kiến. **Nếu không đạt, dừng và xem lại mô hình dữ liệu.**

### Giai đoạn 2 – Học
Onboarding 6 bước (bỏ bước kiểm tra xếp trình độ, nối "đã biết một ít" thẳng sang chọn chữ viết), Home (lần đầu và thường), Roadmap, trình phát bài học nhiều bước, 3 loại câu hỏi (đúng/sai có biểu tượng, không chỉ màu), hoàn thành bài, lỗi tải bài và offline.
**Nghiệm thu (M2):** người chưa biết gì đi hết onboarding, học trọn bài Hiragana đầu tiên, thấy kết quả, quay lại Home thấy bài kế tiếp.

**Tình trạng (2026-12-11):** Giai đoạn 2 xong. Các mục trước đây ghi "chưa làm" nay đã có: điểm và cấp (Hành trình, màn hoàn thành bài), "đã thêm N chữ vào ôn tập", link đăng nhập ở Welcome, thẻ tài khoản và trạng thái đồng bộ ở sidebar, thanh điều hướng bấm được đủ mục, thẻ thành tựu "Hiragana Master" (ở Hành trình), rules `items`/`sessions`/`realLife` đã siết kiểu dữ liệu và có test. Còn lại:

| Mục chưa làm | Lý do / phụ thuộc | Làm ở |
|---|---|---|
| Home tablet/desktop vẫn một cột; chưa có khối "Cấp · điểm" như thiết kế | Finding L2-13 | Review layer 2 |
| Hướng dẫn 3 bước (coach-mark) và "Bỏ qua hướng dẫn" trên Home lần đầu; "Bỏ qua thiết lập" ở onboarding desktop | Thiết kế mới có khung 1/3, cần khung 2–3. Finding L2-14 | Sau khi có thiết kế |
| Màn mời sau bài học đầu tiên (hiện chỉ có thẻ ở Hành trình) | Finding L2-15 | Review layer 2 |
| Màn "bài đang khóa" riêng; hiện bài khóa hoặc không có ra trang 404 chung | N3: chỉ có 1 bài nên chưa thử được, địa chỉ lạ 404 trên hosting tĩnh | Khi có thêm bài |
| Không có lối vào Cài đặt/Tài khoản trên thanh điều hướng mobile | K7: cần quyết định thiết kế | Chờ quyết định |
| Biến thể Roadmap "Phase hoàn thành" chỉ làm hàng thu gọn | Chưa có bài nào để hoàn thành cả Phase | Khi đủ nội dung Phase 1 |
| Bài kiểm tra xếp trình độ (`feature.placement_test=false`) | Quyết định: không làm ở MVP. Còn câu hỏi mở: có bỏ liên kết onboarding → kiểm tra trên canvas không | Sau ra mắt nếu dữ liệu cần |
| Phase 1 đã có 31 bài (11 unit) và Phase 2 có 31 bài Katakana (11 unit). Còn lại: rà soát tiếng Nhật; Phase 3 đã soạn đủ 73 bài; Phase 4–7 chưa có bài nào | Xem mục 4 | Song song, **ưu tiên cao nhất** |
| Phát âm dùng giọng đọc ja-JP của trình duyệt, chưa có audio thu sẵn | Cần audio và chốt nguồn | Trước Giai đoạn 6 |
| Tải lại trang khi đang offline chưa chạy (chưa có service worker) | PWA ngoại tuyến | Giai đoạn 7 |
| Hai thiết kế còn thiếu: hộp xác nhận lại mật khẩu; gộp/bỏ dữ liệu khách | Code đang dùng lại style dialog (xem Giai đoạn 4) | Cần vẽ trước khi ra mắt |
| Nhánh `feat/p0-scaffold` trên remote chưa xoá | Chờ bạn đồng ý | — |

### Giai đoạn 3 – Ôn tập, luyện tập, động lực
- `lib/srs` (hộp Leitner, khoảng cách từ Remote Config, test đầy đủ), `items/{code}`, `sessions/{id}` gom câu trả lời, `lib/streak` tính từ `days` theo múi giờ người học.
- Màn Ôn tập (đến hạn, đã xong, chưa có gì), Luyện tập (kể cả "chưa đủ chữ"), Hành trình, Nhắc học (cài đặt, lịch .ics), Comeback, Weekly Recap, chuỗi ngày và phần thưởng.
- **Nghiệm thu (M3):** học xong, ngày hôm sau thấy mục đến hạn đúng lịch; ôn xong thấy "hôm nay đã xong"; chuỗi ngày đúng qua nhiều múi giờ và khi bỏ ngày.

**Tình trạng (2026-12-11):** Giai đoạn 3 xong các màn Ôn tập, Luyện tập, Hành trình, Cài đặt nhắc học (kèm `.ics`), Comeback, Weekly Recap. Mọi ngưỡng và điểm nằm trong Remote Config (`srs.*`, `practice.*`, `points.*`, `journey.*`, `habit.*`, `comeback.*`). Mục **chưa làm hoặc lệch thiết kế**:

| Mục | Ghi chú |
|---|---|
| Ôn tập có thêm bước "Hiện đáp án" và màn tổng kết (nhớ ngay lần đầu, điểm, về trang chủ) | Thêm so với thiết kế |
| Luyện tập mới có 2 chế độ (Nghe→chọn chữ, Nhìn chữ→cách đọc); thiếu "Ghép chữ với âm" và danh sách "Gần đây" | Làm sau. Chế độ Luyện tập trộn đã chốt nghiệp vụ (2026-12-18), xem mục 4 |
| Hành trình: hàng "Nghe" hiện "Chưa có dữ liệu" | Chờ dữ liệu nghe |
| Màn "Bạn đã làm được gì" (JourneyCanDo) | Chưa làm |
| Bảo vệ chuỗi tính theo tuần (`streak.freeze_per_week`), không phải "tối đa 2 lần/tháng" như thiết kế; chưa đếm số lần đã dùng | Cần chốt lại quy tắc |
| Comeback chỉ hiện biến thể "chuỗi mới" trừ khi có bảo vệ chuỗi | |
| Recap: "từ mới" thay bằng "bài học"; "Điểm sáng / Cần chú ý" suy ra từ chữ đã thuộc và chữ sai nhiều nhất; nút "Ôn" mở /review/ (chưa lọc theo chữ) | |
| Cài đặt: mục tiêu lấy từ cấu hình onboarding (10/20/30), thiết kế ghi 5/15/30 | |
| Nhắc qua email bị khoá (cần tài khoản); thông báo trình duyệt chỉ chạy khi app đang mở; lịch `.ics` là cách nhắc ngoài app | Push thật cần Functions (Giai đoạn 7) |
| Banner "Hôm nay bạn chưa học" và thẻ Recap trên Home không có trong thiết kế | Thêm mới |

### Giai đoạn 4 – Tài khoản, xuất nhập dữ liệu (đã làm xong phần code)
Đã làm: đăng ký bằng `linkWithCredential` (giữ nguyên uid khách), đăng nhập email/Google với lỗi trung tính, khóa tạm sau N lần sai, quên/đặt lại mật khẩu, xác minh email qua `/auth/action`, đăng xuất (hỏi khi còn mục chưa đồng bộ), phiên hết hạn, gộp dữ liệu khách khi đăng nhập, màn Tài khoản, thẻ trạng thái đồng bộ ở sidebar, Sao lưu/Khôi phục (xem trước, lỗi rõ ràng, checksum), nhắc sao lưu trên Home, Xóa tài khoản (gõ XÓA, xác nhận lại đăng nhập nếu quá cũ). Test: unit, e2e (auth, backup/xóa), axe.

| Khác thiết kế / chưa làm | Ghi chú |
|---|---|
| Không có "Đổi email" ở màn Verify và trong Tài khoản | Chưa làm |
| Điều khoản / Chính sách chỉ là chữ gạch chân, chưa có trang | Giai đoạn 6 |
| Đăng nhập Google chưa e2e được (popup); chỉ test ánh xạ lỗi | |
| Hạn liên kết đặt lại lấy từ `auth.reset_link_minutes` (60, đúng thực tế Firebase) thay vì 30 trong thiết kế | |
| Hộp xác nhận lại mật khẩu và hộp đổi mật khẩu chưa có thiết kế, dùng lại style dialog | Cần vẽ |
| Danh sách thiết bị ở "Dữ liệu và đồng bộ" bỏ (Firebase không liệt kê được thiết bị nếu không có Functions) | |
| Merge / Xóa / Khôi phục là lớp phủ toàn màn hình, không thấy app mờ phía sau | |
| Trạng thái đồng bộ "lỗi" không đếm số lần thử; "Thử lại" chỉ xóa lỗi | |
| Màn phiên hết hạn nằm trên khung chờ thay vì app bị làm mờ; chưa có e2e và chưa chụp ảnh | |
| Tên tệp sao lưu `kotolumi-YYYY-MM-DD.json` (thiết kế ghi `nihongo-journey-`) | |
| Khóa đăng nhập chỉ ở phía client (làm chậm, không phải bảo mật); Firebase vẫn tự giới hạn | |
| Tài khoản khách bỏ không dùng sẽ tích lũy, cần dọn bằng job (xem tài liệu Firebase) | |
| Sao lưu/khôi phục tệp và nhắc sao lưu đang **ẩn** bằng cờ `feature.backup` (mặc định tắt, code vẫn còn). Bật cờ trong Remote Config là hiện lại: màn `/account/backup/`, banner Home, nút ở Hành trình/Cài đặt/Tài khoản, nút "Tải dữ liệu trước" khi xóa tài khoản | Bật khi cần |
| Cấu hình console (Email Enumeration Protection, mẫu email, action URL, App Check) chưa đặt, không phải code | Việc của bạn trên console |

**Nghiệm thu (M4):** đăng ký giữ nguyên tiến độ (e2e), quên mật khẩu và xác minh email chạy qua giao diện (e2e), xóa tài khoản xóa sạch dữ liệu (e2e). Đăng nhập máy khác xem đúng dữ liệu: kiểm tra tay trên bản thật.

### Giai đoạn 5 – Nội dung đời thường
Hub 3 nhóm (Biển hiệu, Thực đơn, Tên ga; Tên ga mở khóa theo quy tắc trong dữ liệu), các màn tình huống và kết quả, tiến độ lưu `realLife/{itemCode}`. Biển, thực đơn, tấm tên ga vẽ bằng code. Rà soát tiếng Nhật bắt buộc trước khi mở.
**Nghiệm thu (M5):** đủ tính năng MVP, mỗi nhóm có nội dung đã rà soát và mở khóa đúng.

**Trạng thái Giai đoạn 5: code xong, chờ rà soát tiếng Nhật.** Đã làm: hub 3 nhóm, màn Biển hiệu / Thực đơn / Tên ga, màn kết quả, tiến độ `realLife/{situation}` (rules + test), từ vào hàng ôn tập, đưa vào sao lưu/hợp nhất, thẻ vào hub ở Home, e2e và ảnh chụp mobile + desktop.

| Chưa làm / khác thiết kế | Ghi chú |
|---|---|
| Nội dung (4–5 tình huống mỗi nhóm, 31 từ) do tôi soạn nháp, `reviewed: false` ở cả 3 tệp; build cảnh báo | **Cần người rành tiếng Nhật rà soát trước khi mở** |
| Tính năng **ẩn** bằng cờ `feature.real_life` (mặc định tắt) | Bật trong Remote Config sau khi rà soát |
| Nhóm Tên ga khóa tới khi xong mọi bài của Phase 3 (hiện Phase 3 chưa có bài nên vẫn khóa); cờ `real_life.unlock_all` mở hết | |
| Thiết kế không có lối vào hub: thêm thẻ "Nhật Bản đời thường" ở Home | Thẻ này chưa có trong canvas |
| Hub hiện thanh điều hướng dưới trên mobile; màn tình huống nằm ngoài khung (không sidebar desktop) | |
| Thẻ biển báo chạm để xem cách đọc; nút "Tiếp tục" luôn bấm được | |
| Đề Tên ga ghi "ga sắp đến" thay "ga tiếp theo" (đúng hơn với loa báo ga) | |
| Hub chưa có thiết kế cho trạng thái 0 từ đã gặp: dùng câu "Mỗi tình huống đưa từ mới…" | |
| Tình huống không cộng điểm/chuỗi | |
| Từ đời thường tính vào "chữ đã thuộc" khi sao lưu, nhưng không vào Hành trình/Luyện tập | |
| Địa chỉ tình huống dùng `sign-1` (không dấu chấm) vì dấu chấm làm router tải lại trang | |

### Giai đoạn 6 – Hoàn thiện và ra mắt
**Tình trạng (2026-12-11): chưa bắt đầu.** Đã làm trước một phần: 404 và màn lỗi chung theo thiết kế, toast, dải báo khi máy chủ từ chối ghi, kiểm thử phóng chữ 200% ở 320 px, [deployment.md](./deployment.md). Còn lại: trang công khai, Điều khoản và Chính sách (cần người viết), favicon/SEO, Lighthouse, ma trận trình duyệt và mạng, thử với người học thật, **App Check (có biến `APPCHECK_SITE_KEY` nhưng code chưa triển khai)**, giám sát lỗi, cảnh báo ngân sách, audio, và rà soát tiếng Nhật.

- Hoàn thiện: toàn bộ trạng thái, âm thanh, hiệu năng (Lighthouse mobile), truy cập (axe, bàn phím, trình đọc màn hình, phóng chữ 200%), trang công khai, Điều khoản và Chính sách riêng tư, favicon, SEO cơ bản.
- QA: ma trận trình duyệt (Chrome, Safari iOS/macOS, Firefox, Edge, Android Chrome), mạng (tốt, chậm, offline, mất mạng giữa bài), kịch bản dữ liệu (người mới, quay lại sau 5 ngày, nhiều múi giờ, nhiều mục đến hạn), kiểm tra bảo mật, thử với 5–10 người học thật.
- Ra mắt beta: chuyển sang `kotolumi-prod`, trỏ tên miền, cấu hình email gửi từ miền riêng, cảnh báo ngân sách và lỗi, khởi động mềm một nhóm nhỏ trong 1–2 tuần, giữ bản trước để quay lại.

### Giai đoạn 7 – Sau ra mắt
Theo dõi: tỷ lệ hoàn thành onboarding, tỷ lệ xong bài đầu tiên, giữ chân ngày 1/7/30, tỷ lệ đăng ký từ khách, số lượt ghi mỗi người mỗi ngày, tỷ lệ lỗi. Ưu tiên tiếp theo theo tín hiệu: nhắc học đẩy và email tóm tắt tuần (Functions), gộp dữ liệu khách, FSRS, thêm nội dung đời thường, Katakana nâng cao và N5 trọn vẹn, tiếng Anh, bài kiểm tra xếp trình độ (nếu dữ liệu cho thấy người có nền bị để lạc), PWA ngoại tuyến đầy đủ.

## 4. Nội dung học (song song)

| Nội dung | Cần xong trước | Ghi chú |
|---|---|---|
| Định dạng JSON (schema, `schemaVersion`) và script kiểm tra | Giai đoạn 1 | Fail CI nếu nội dung sai hình dạng |
| Hiragana: 46 chữ, nhóm hàng, romaji, âm thanh, nét viết | Giai đoạn 2 | **Đã soạn (2026-12-11)**: 102 chữ (46 cơ bản, 23 âm đục và bán đục, 33 âm ghép) với gợi ý đọc và từ ví dụ; chưa có nét viết, chưa có audio thu sẵn; chưa rà soát |
| Bài học Hiragana và câu hỏi (3 loại) | Giai đoạn 2 | **Đã soạn**: 31 bài, 334 câu. Mới có 2 kiểu câu hỏi: "chữ nào đọc là …" và "từ … có chứa chữ nào". Chưa có "ghép chữ với âm" hay đọc từ ngắn |
| Katakana tương tự | Giai đoạn 3 | **Đã soạn (2026-12-11)**: 102 chữ, 31 bài, 293 câu, cùng cách làm với Hiragana, kèm mẹo phân biệt chữ dễ nhầm (シ/ツ, ソ/ン…). Hai bài trường âm ー và âm ngắt ッ đã soạn (2026-12-11, dạy qua từ vựng). Chưa có âm mở rộng (ファ, ティ…) |
| Từ vựng khởi đầu cho luyện tập | Giai đoạn 3 | **Đã soạn đủ 73 bài (2026-12-11)**: chào hỏi, số đếm và giờ giấc, thứ trong tuần, gia đình và con người, ăn uống, nơi chốn và phương tiện, đồ vật, màu sắc, thiên nhiên, động từ cơ bản, tính từ い, cơ thể và sức khỏe, trường học, công việc, mua sắm (tiền, quần áo), nhà cửa, bốn mùa, động từ nâng cao, tháng và ngày, đếm số lượng và tuổi, món ăn Nhật, thành phố và các nước, động vật, tính từ な, sở thích, từ để hỏi và từ thông dụng, ôn tập cuối (gồm 16 bài ôn) với hơn 450 từ, mỗi từ có nghĩa, ví dụ và giọng đọc của trình duyệt. Chưa rà soát. Một số từ (かんごし, けいさつ, かいぎ, ひるやすみ) chưa xác minh có thuộc danh sách N5 chính thức |
| Nội dung đời thường: biển hiệu, thực đơn, tên ga | Giai đoạn 5 | Mỗi nhóm 5–8 tình huống ở MVP (thiết kế mới có 1) |
| Rà soát bởi người rành tiếng Nhật | Trước Giai đoạn 6 | Bắt buộc cho nội dung đời thường |

### Cách sửa nội dung

- Bài học nằm ở `content/lessons/*.json`, lộ trình ở `content/roadmap.json`. Sửa trực tiếp các tệp này; `npm run content:build` kiểm tra schema và `lib/content/curriculum.test.ts` kiểm tra tính nhất quán (mỗi chữ có câu hỏi, không có hai lựa chọn đọc giống nhau, từ ví dụ khớp đáp án).
- Câu hỏi của bài ôn chỉ được dùng chữ đã học ở bài trước hoặc bài hiện tại (kiểm khi build).
- e2e không đọc `content/` mà đọc `tests/fixtures/content/` (bản đóng băng của 3 bài đầu), nên thêm bài không làm vỡ test. Xem `tests/fixtures/README.md`.
- Mỗi chữ có mã `hira.*` hoặc `kata.*`; Hành trình chỉ đếm `hira.*`, nên Katakana chưa có thống kê riêng.
- Bài từ vựng khai báo `itemKind: "word"`; mã từ là `vocab.<romaji>`. Từ được ôn trong hàng ôn tập và không tính vào Hành trình. Hiện chưa đưa vào Luyện tập (chỉ dành cho chữ); chế độ Luyện tập trộn (chốt 2026-12-18, chưa làm) sẽ đưa từ vựng vào, từ đời thường thì không. Câu hỏi từ có ba kiểu: nghĩa của từ (`optionShows: "hint"`), từ theo nghĩa (`"ch"`) và cách đọc (`"romaji"`, có thể thêm đáp án nhiễu `decoy` như `sakaa` cho サッカー). Mỗi bước học có thể có `note` (mẹo, quy tắc).
- `ぢ` và `づ` (cũng như `ヂ`, `ヅ`) chưa được dạy thành chữ riêng vì đọc trùng `じ` và `ず` (chỉ nhắc trong gợi ý); Phase 2 xử lý cùng trường âm và âm ngắt.
- Tổng số chữ Hiragana cho thành tựu "Hiragana Master" lấy từ Remote Config `journey.hiragana_total` (mặc định 102); nếu thêm hay bớt chữ phải đổi cùng lúc.

### Đề xuất đang chờ duyệt: API server

Kế hoạch chuyển truy cập dữ liệu từ client gọi thẳng Firestore sang API của Next.js (REST, hợp đồng Zod dùng chung, phiên cookie, outbox offline, rules từ chối tất cả) nằm ở [api-server-plan.md](./api-server-plan.md). Chưa triển khai; cần chốt các câu hỏi ở mục 13 của tài liệu đó trước. Thay đổi này bỏ `output: 'export'` và cần gói Blaze.

### Ghi chú tính năng (chưa làm): luyện tập đa dạng, bớt nhàm

Yêu cầu của chủ dự án (2026-12-11). Mới chỉ ghi lại, chưa thiết kế hay code. Hiện mọi câu hỏi chỉ có một kiểu: chọn một trong bốn đáp án, hiển thị chữ, romaji hoặc nghĩa (`optionShows`: `ch`, `romaji`, `hint`).

**1. Nhiều dạng câu hỏi hơn.** Ý tưởng cần cân nhắc, làm dần từng dạng:
- nghe giọng đọc rồi chọn chữ hoặc nghĩa (đã có giọng đọc của trình duyệt);
- ghép cặp: nối từ với nghĩa;
- điền chỗ trống trong câu ví dụ (đã có sẵn `example` của mỗi từ);
- gõ romaji hoặc kana (cần xử lý nhập IME, dễ lỗi trên điện thoại);
- sắp xếp lại các chữ hoặc các từ thành câu;
- đúng hoặc sai.
Cần: mở rộng schema (`kind` của câu hỏi, giữ tương thích `schemaVersion`), một component riêng cho mỗi dạng, và tỷ lệ các dạng nên đặt trong Remote Config thay vì hard-code.

**2. Câu hỏi hoặc đáp án có hình ảnh thực tế.** Phù hợp nhất với từ vựng cụ thể (đồ ăn, động vật, đồ vật, nơi chốn, biển hiệu). **Bổ sung (2026-12-18):** chủ dự án muốn phần học từ vựng có hình minh họa để dễ nhớ, nên ảnh không chỉ dùng trong câu hỏi mà còn hiện ngay trên thẻ học từ (bước `learn`), cạnh chữ, romaji, nghĩa và ví dụ. Hiện thẻ từ chưa có trường ảnh nào. Ưu tiên từ cụ thể nhìn thấy được (đồ ăn, động vật, đồ vật, nơi chốn, màu sắc); từ trừu tượng (động từ, tính từ, hỏi đáp) có thể không cần ảnh, nên trường `image` là tùy chọn. Cần chốt trước:
- nguồn ảnh và **giấy phép** (ảnh tự chụp, ảnh có giấy phép cho phép dùng thương mại và ghi nguồn, hoặc kho ảnh trả phí). Không lấy ảnh từ web tùy ý;
- dung lượng và tải ảnh: site là tĩnh nên ảnh nằm trong bản build hoặc trên Storage/CDN, cần nén (WebP/AVIF), kích thước cố định để không nhảy bố cục, và tải trước ảnh của câu kế tiếp;
- truy cập: mọi ảnh cần văn bản thay thế (`alt`), và ảnh không được là cách duy nhất để trả lời;
- offline: ảnh có được cache không (liên quan đến service worker ở Giai đoạn 7);
- schema: thêm trường `image` (đường dẫn, `alt`, nguồn, giấy phép) cho từ, rồi dùng được ở cả đề bài lẫn đáp án.

**3. Chế độ học trộn lộn xộn (xáo trộn).** Trộn từ nhiều bài và nhiều chủ đề thay vì học theo thứ tự. **Đã chốt nghiệp vụ (2026-12-18), xem "Đặc tả nghiệp vụ: Luyện tập trộn" bên dưới.** Các câu hỏi ban đầu:
- lấy từ những mục đã học (không đưa từ chưa gặp vào), ưu tiên mục đến hạn ôn theo SRS;
- có tính điểm và hàng ôn tập như phiên Luyện tập hiện tại hay chỉ là chế độ thử sức;
- phạm vi trộn: cả Hiragana, Katakana và từ vựng, hay cho người học chọn;
- kết hợp với mục 1: mỗi phiên xen nhiều dạng câu hỏi;
- số câu mỗi phiên, thứ tự ngẫu nhiên có hạt giống để test được, và các ngưỡng này đặt trong Remote Config.

Gợi ý thứ tự: (3) trộn từ đã học trước, vì ít đụng schema và tận dụng được Luyện tập hiện có; rồi (1) vài dạng dễ nhất (nghe, đúng sai, điền chỗ trống); (2) làm sau cùng vì phụ thuộc vào việc có ảnh hợp lệ. Cần thiết kế trên canvas (`design/canvas`) cho các dạng câu hỏi mới trước khi code.

#### Đặc tả nghiệp vụ: Luyện tập trộn (mục 3)

**Tình trạng (2026-12-18): đã chốt nghiệp vụ theo hiện trạng code, chưa thiết kế canvas, chưa code.** Các quyết định dưới đây do Claude đề xuất sau khi đọc `features/practice/*` và `lib/practice/questions.ts`; chủ dự án duyệt khi xem PR đầu tiên.

**Mục tiêu.** Một chế độ thứ ba trong tab Luyện tập: mỗi phiên trộn các mục người học đã học từ nhiều bài, thay vì chỉ hỏi chữ kana theo hai chế độ hiện có. Giúp nhớ lâu hơn và bớt nhàm, nhưng vẫn nằm trong vòng lặp học hằng ngày.

**Quyết định chính.**

| Câu hỏi | Quyết định | Lý do |
|---|---|---|
| Có tính điểm và đưa vào hàng ôn tập không? | **Có**, giống hệt Luyện tập hiện tại. Không làm chế độ "thử sức" riêng | Hai kiểu luyện tập cùng loại mà quy tắc khác nhau sẽ gây rối. Người học trả lời sai thì cần được ôn lại dù đang ở chế độ nào |
| Phạm vi trộn | **Người học chọn**: Hiragana, Katakana, Từ vựng. Mặc định chọn tất cả loại đã học (loại chưa học thì ẩn). Phải chọn ít nhất một loại | Có người chỉ muốn ôn chữ, có người muốn ôn từ. Chọn là một bước nhẹ trên màn chọn chế độ |
| Từ đời thường (biển hiệu, thực đơn, tên ga) | **Không đưa vào** | Giữ nguyên quyết định cũ: nhóm này nằm riêng, chưa rà soát, và tình huống không cộng điểm |
| Trả lời đúng có nâng hộp SRS không? | **Không**, như Luyện tập hiện tại. Chỉ Ôn tập mới nâng hộp | Tránh việc luyện nhanh làm lịch ôn bị đẩy xa mà người học chưa được kiểm tra đúng nhịp |

**Quy tắc chọn mục.**
- Chỉ lấy mục đã có trong `items` của người học (đã học), thuộc loại đã chọn. Không bao giờ đưa mục chưa gặp.
- Mỗi phiên lấy theo thứ tự ưu tiên: (1) mục đang đến hạn ôn theo SRS, (2) mục vừa sai gần đây (hộp thấp, có `lapses`), (3) còn lại ngẫu nhiên. Tỷ lệ (1)+(2) tối đa `practice.mix.priority_share` (mặc định 0.5) để phiên không toàn mục khó.
- Mỗi mục được hỏi một lần trước khi lặp lại; không có hai câu liền nhau cùng một mục; ưu tiên xen kẽ loại (không quá `practice.mix.max_same_kind_run` câu liền nhau cùng loại, mặc định 3).
- Đáp án nhiễu chỉ lấy từ mục đã học **cùng loại** với câu hỏi (kana với kana, từ với từ).
- Thứ tự ngẫu nhiên nhận hàm `random` truyền vào để test được (như `buildQuestions` hiện có).

**Dạng câu hỏi trong phiên.**
- Câu kana: dùng lại hai chế độ hiện có (Nghe → chọn chữ, Nhìn chữ → cách đọc), xen kẽ.
- Câu từ vựng: dùng ba kiểu đã có trong nội dung bài từ vựng: nghĩa của từ, từ theo nghĩa, cách đọc (kể cả `decoy` nếu có). Giọng đọc dùng của trình duyệt như ở bài học.
- Tỷ lệ các dạng đặt trong `practice.mix.mode_weights`, không hard-code. Dạng câu mới (đúng/sai, điền chỗ trống, ghép cặp) làm ở bước sau, theo mục 1.

**Điểm, chuỗi ngày, phiên.**
- Đúng: cộng `points.per_practice_correct` (hiện 3) cho cả kana và từ vựng; sai không trừ điểm. Không thêm khóa điểm mới.
- Sai: `applyGrade(item, 'again')` đưa mục về hộp 1 và hiện ở Ôn tập trong ngày, tính một lần `lapse`. Giống Luyện tập hiện tại.
- Chuỗi ngày và số phút học ghi như Luyện tập: ngày được tính từ câu trả lời đầu tiên, một phiên tính tối thiểu một phút.
- Lưu `sessions` với `kind: 'practice'` và thêm trường `variant: 'mix'` cùng `scope` (các loại đã chọn). Trường mới phải tùy chọn để tương thích dữ liệu và sao lưu cũ (`schemaVersion`).
- Hành trình: từ vựng vẫn **không** tính vào "chữ đã thuộc" (không đổi). Điểm và số phút của phiên trộn thì tính bình thường.
- Chưa chặn cày điểm, theo quyết định 2026-12-17; phải xem lại cùng Luyện tập trước khi bật bảng xếp hạng (F7).

**Điều kiện mở và trạng thái đặc biệt.**
- Cần tối thiểu `practice.mix.min_items` mục đã học thuộc phạm vi đã chọn (mặc định 8, lớn hơn `practice.min_learned_chars` = 5 của chế độ kana để đáp án nhiễu có đủ loại). Chưa đủ thì dùng màn "chưa đủ chữ" hiện có, kèm câu chỉ ra còn thiếu bao nhiêu và gợi ý học tiếp bài nào.
- Số câu mỗi phiên dùng chung `practice.question_counts` và `practice.default_question_count`; thời gian ước tính dùng `practice.seconds_per_question`. Khi phiên trộn có câu từ vựng (đọc lâu hơn), thêm hệ số `practice.mix.word_seconds_factor` (mặc định 1.5) vào ước tính.
- Khách dùng được như Luyện tập; dữ liệu nằm trong máy và được gộp khi đăng nhập như các phần khác.
- Thoát giữa chừng: giữ nguyên hành vi hiện tại (điểm và ngày học của các câu đã trả lời vẫn được ghi).

**Màn hình cần thiết kế (canvas, trước khi code).**
1. Màn chọn chế độ: thêm thẻ "Trộn" (đề xuất gắn nhãn "Mới"), khối chọn phạm vi (ba ô bật/tắt), giữ chọn số câu.
2. Câu hỏi: dùng chung khung `PracticeSession`; câu từ vựng hiển thị theo `optionShows` (`hint`, `ch`, `romaji`). Cần một biến thể bố cục cho đáp án là nghĩa tiếng Việt (dài hơn một chữ kana).
3. Kết quả: như hiện tại, thêm danh sách mục sai chia theo loại, nút "Ôn ngay" mở Ôn tập.
4. Trạng thái: chưa đủ mục, chỉ chọn một loại, lỗi tải dữ liệu.

**Nghiệm thu.**
- Phiên trộn chỉ chứa mục người học đã học, thuộc đúng phạm vi đã chọn; đáp án nhiễu cùng loại; không mục nào lặp liền kề.
- Với cùng `random` thì ra cùng bộ câu hỏi (unit test `buildMixQuestions`).
- Mục đến hạn và mục vừa sai xuất hiện trước, không vượt `practice.mix.priority_share`.
- Trả lời sai: mục hiện ở Ôn tập trong ngày; trả lời đúng: hộp SRS không đổi, điểm tăng đúng `points.per_practice_correct`.
- Khóa Remote Config mới (`practice.mix.*`) có mặc định trong `lib/config/defaults.ts`, không có hằng số trong component.
- e2e: chọn phạm vi, làm hết phiên, thấy điểm và danh sách sai; trộn khi chưa đủ mục hiện màn "chưa đủ".

**Rủi ro và việc để sau.**
- Nội dung từ vựng chưa được người rành tiếng Nhật rà soát; đưa vào luyện tập làm lỗi lộ ra nhiều hơn. Cần rà soát sớm các từ đã nêu ở mục 4.
- Từ vựng chưa có audio thu sẵn nên câu nghe từ dùng giọng trình duyệt, chất lượng khác nhau giữa thiết bị.
- Chưa làm: dạng câu mới, hình ảnh, ghép cặp, "Ghép chữ với âm", danh sách "Gần đây".

### Ghi chú tính năng (chưa làm): học theo chủ đề đời sống hằng ngày

Yêu cầu của chủ dự án (2026-12-18). Mới chỉ ghi lại, chưa thiết kế hay code.

- Người học chọn một chủ đề quen thuộc (ăn uống, mua sắm, di chuyển…) để học và luyện, không phải đi theo thứ tự lộ trình.
- Mỗi chủ đề gộp hai phần: **từ vựng theo chủ đề** và **tình huống hội thoại** (gọi món, hỏi đường, thanh toán…).
- **Mở ngay từ đầu**, không cần học xong kana; phần này nên hiện romaji mặc định.
- Hiện đã có: 23 nhóm từ vựng theo chủ đề trong Phase 3 (chỉ vào được qua lộ trình) và hub "Nhật Bản đời thường" (biển hiệu, thực đơn, tên ga, chuyên đọc). Chưa có nội dung hội thoại nào.
- Gợi ý để cân nhắc khi làm: tận dụng từ vựng Phase 3 qua một tệp ánh xạ chủ đề, không soạn lại; thêm nhóm "Chủ đề" vào hub đời thường; mã từ dùng chung `vocab.<romaji>` để không nhân đôi mục ôn; có thể thêm bộ lọc chủ đề cho Luyện tập trộn.
- Cần chốt trước: danh sách chủ đề, cách tính điểm cho tình huống, và ai soạn và rà soát hội thoại (khối lượng lớn, bắt buộc có người rành tiếng Nhật).

### Ghi chú tính năng (chưa làm): phần giảng bài như giáo trình

Yêu cầu của chủ dự án (2026-12-11). **Tình trạng (2026-12-11): đã làm bước `lecture` trong player và schema; đã soạn bài giảng cho 20 bài Hiragana; còn lại chưa có.** Cách soạn: [lecture-authoring.md](./lecture-authoring.md). Các mục dưới đây là phân tích ban đầu; trang đọc riêng `/lesson/<mã>/guide/` chưa làm (hiện xem lại bài giảng bằng cách học lại bài).

**Hiện trạng (trước khi làm, đã xem code):** một bài học gồm bước `learn` (băng chuyền từng chữ hoặc từ, mỗi mục có nghĩa, ví dụ, giọng đọc; kèm một `note` tối đa 500 ký tự) rồi bước `quiz`. Chưa có chỗ nào để "giảng" một khái niệm: người học chỉ xem thẻ rồi bị hỏi. Với kana và từ vựng thì tạm đủ, nhưng với ngữ pháp (Phase 4) và cách đọc kanji (Phase 5) thì không dạy được nếu thiếu phần giải thích.

**Mong muốn:** mỗi bài có một phần bài giảng như giáo viên giảng từng bài. Phần này **tùy chọn**: người học tự đọc, bỏ qua được, và quay lại đọc lúc nào cũng được.

**Hướng làm (để thảo luận):**
- Thêm loại bước thứ ba `lecture` vào schema bài học, gồm danh sách khối nội dung: tiêu đề, đoạn văn, quy tắc, bảng so sánh, ví dụ kèm giọng đọc và nghĩa, mẹo hoặc lỗi hay gặp, ghi chú văn hóa. Dùng vài kiểu khối cố định thay vì Markdown tự do để kiểm tra được ở build và dễ hiển thị trên điện thoại.
- Trong lúc học: bước "Bài giảng" đứng trước `learn`, có nút "Bỏ qua, vào học luôn". Người học thấy rõ đây là lựa chọn, không phải điều kiện để qua bài.
- Quay lại tự học: từ Lộ trình và từ chính bài đó có nút "Đọc bài giảng" mở trang đọc riêng (ví dụ `/lesson/<mã>/guide/`, cần thêm vào `generateStaticParams`), không tạo phiên học, không tính điểm, không ảnh hưởng chuỗi ngày học và hàng ôn tập. Có thể thêm đánh dấu "đã đọc" nhẹ nhàng, tách khỏi tiến độ bài.
- Cho phép từ bài giảng nhảy sang phần luyện (và ngược lại: từ câu hỏi sai có đường dẫn tới phần giải thích liên quan).
- Các khối ví dụ dùng lại giọng đọc của trình duyệt như hiện nay; ảnh minh họa dùng chung với tính năng hình ảnh ở mục trước.

**Cần chốt trước:**
- Khối lượng soạn rất lớn: 73 bài Phase 3, 62 bài kana, rồi toàn bộ Phase 4–7. Nên bắt đầu từ Phase 4 (ngữ pháp, nơi bài giảng cần nhất) và vài bài kana khó (âm đục, âm ghép, trường âm, âm ngắt), còn từ vựng chỉ cần phần giới thiệu ngắn.
- Chất lượng giảng giải bắt buộc phải có người rành tiếng Nhật rà soát, nặng hơn ví dụ đơn lẻ vì sai ở đây là sai quy tắc.
- Giọng văn và độ dài: mỗi bài giảng nên đọc xong trong 2–4 phút; cần mẫu viết thống nhất (cấu trúc cố định: mục tiêu, giải thích, ví dụ, lỗi hay gặp, tóm tắt).
- Thiết kế canvas cho màn đọc (mobile và desktop) và cho chỗ đặt nút "Đọc bài giảng" trước khi code. Giới hạn hiện tại `steps` tối đa 8 và `title` 40 ký tự vẫn đủ dùng, nhưng cần nâng `note` hoặc thay bằng khối.
- Chi phí offline: bài giảng là văn bản nên nhẹ, nhưng cần xét cache cùng service worker (Giai đoạn 7).

**Liên hệ với các ghi chú khác:** bài giảng nên làm trước tính năng hình ảnh và dạng câu hỏi mới, vì Phase 4 phụ thuộc vào nó; chế độ trộn lộn xộn thì độc lập.

## 5. Danh sách kiểm tra ra mắt

- Các giai đoạn 0–5 đạt nghiệm thu.
- Rules test xanh, App Check bật, không có khóa bí mật trong mã nguồn hay lịch sử git.
- Nội dung tiếng Nhật đã được rà soát.
- Remote Config đã đặt giá trị thật; app chạy đúng khi không tải được cấu hình (dùng mặc định).
- Email xác minh và đặt lại gửi từ miền đúng, mẫu tiếng Việt, link về đúng trang.
- Điều khoản và Chính sách riêng tư có nội dung thật; nút xóa tài khoản và xuất dữ liệu hoạt động.
- Lighthouse mobile đạt mức mục tiêu, axe không còn lỗi nghiêm trọng.
- Cảnh báo ngân sách và giám sát lỗi đã bật.
- Có kế hoạch quay lại bản trước.

## 6. Rủi ro của kế hoạch

| Rủi ro | Ảnh hưởng | Giảm thiểu |
|---|---|---|
| Nội dung học chậm hơn code | Trễ M2, M3, M5 | Bắt đầu nội dung từ Giai đoạn 0, dùng nội dung tối thiểu để thử trước |
| Offline/đồng bộ không như mong đợi | Phải đổi mô hình | Giai đoạn 1 kiểm chứng sớm |
| Chi phí Firestore | Vượt hạn mức miễn phí | Đo từ Giai đoạn 1, gom ghi, cảnh báo ngân sách |
| Thiết kế thiếu màn | Chậm khi code | Hai màn mới ở Giai đoạn 4; thiết kế trước Giai đoạn 4 |
| Phạm vi trượt | Trễ ra mắt | Giữ danh sách "không làm ở MVP" (nhắc đẩy, FSRS, PWA, đa ngôn ngữ, kiểm tra xếp trình độ, gộp dữ liệu) |
| Phụ thuộc một người | Tắc khi vắng | Tài liệu, test, CI đầy đủ để người khác tiếp nhận được |

## 7. Việc cần chốt trước khi bắt đầu

Ghi chú 2026-12-11: người rà soát tiếng Nhật và nguồn âm thanh đang chặn việc bật nội dung đời thường và ra mắt.

- Thời gian làm thật sự mỗi tuần (toàn thời gian hay bán thời gian).
- Tên miền và email gửi đi.
- Người rà soát tiếng Nhật và ngày có thể rà.
- Người viết Điều khoản và Chính sách riêng tư.
- Nguồn âm thanh (thu âm hoặc dùng giọng đọc) và bản quyền.

## 8. Chi tiết đầu việc và file theo giai đoạn

Đường dẫn theo cây trong [conventions.md](./conventions.md).

| GĐ | Đầu việc | File chính |
|---|---|---|
| 0 | Khởi tạo Next.js, Tailwind, shadcn, ESLint, Prettier | `next.config.ts`, `tailwind.config.ts`, `eslint.config.mjs` |
| 0 | Token màu, font, bo góc theo thiết kế | `tailwind.config.ts`, `app/globals.css` |
| 0 | Firebase client, Emulator, biến môi trường | `lib/firebase/app.ts`, `firebase/firebase.json`, `.env.example` |
| 0 | Rules và index ban đầu (mặc định từ chối) | `firebase/firestore.rules`, `firebase/firestore.indexes.json` |
| 0 | CI và deploy preview | `.github/workflows/*.yml` |
| 0 | Cấu hình: khóa, mặc định, hook | `lib/config/*`, `firebase/remoteconfig.template.json` |
| 1 | Đăng nhập ẩn danh và hồ sơ mặc định | `lib/firebase/auth.ts`, `lib/repo/profile.repo.ts` |
| 1 | Bộ nạp nội dung và manifest | `lib/content/*`, `scripts/build-content.ts`, `scripts/validate-content.ts` |
| 1 | Bài học tối giản ghi tiến độ | `features/lesson/*`, `lib/repo/progress.repo.ts`, `lib/repo/days.repo.ts` |
| 1 | Offline persistence và kiểm tra | `lib/firebase/firestore.ts`, `tests/e2e/offline.spec.ts` |
| 1 | Rules test cho `users/{uid}` | `tests/rules/users.test.ts` |
| 2 | App shell và điều hướng theo breakpoint | `components/layout/*`, `app/(app)/layout.tsx` |
| 2 | Onboarding 6 bước | `app/onboarding/*`, `features/onboarding/*` |
| 2 | Home, Roadmap | `features/lesson/*`, `app/(app)/home`, `app/(app)/roadmap` |
| 2 | Trình phát bài học nhiều bước, 3 loại câu hỏi | `features/lesson/components/*`, `app/(app)/lesson/[code]` |
| 2 | Trạng thái: khung xương, rỗng, lỗi, offline | `components/feedback/*` |
| 3 | Hộp Leitner và chọn mục đến hạn | `lib/srs/*`, `lib/repo/items.repo.ts`, `lib/repo/sessions.repo.ts` |
| 3 | Màn Ôn tập, Luyện tập | `features/review/*`, `features/practice/*` |
| 3 | Chuỗi ngày, Hành trình, Recap, Comeback | `lib/streak/*`, `features/journey/*` |
| 3 | Cài đặt nhắc học, xuất `.ics` | `features/settings/*` |
| 4 | Đăng ký, đăng nhập, Google | `features/auth/*`, `app/auth/*`, `lib/firebase/auth.ts` |
| 4 | Trang xử lý action URL | `app/auth/action/page.tsx` |
| 4 | Ánh xạ lỗi Firebase sang thông báo trung tính | `lib/errors/map-firebase-error.ts`, `lib/copy/vi.ts` |
| 4 | Xóa tài khoản, xác nhận lại mật khẩu | `features/settings/*`, `lib/repo/*` |
| 4 | Xuất và nhập dữ liệu | `lib/export/*`, `features/settings/*` |
| 4 | App Check, Email Enumeration Protection, mẫu email | cấu hình Firebase, ghi lại trong `docs/` |
| 5 | Hub và 3 nhóm nội dung đời thường | `features/real-life/*`, `app/(app)/real-life/*`, `content/real-life/*` |
| 6 | Trang công khai, Điều khoản, Chính sách | `app/(public)/*` |
| 6 | Hiệu năng, truy cập, QA ma trận trình duyệt | `tests/e2e/*`, báo cáo Lighthouse |
| 6 | Cảnh báo ngân sách, giám sát, chuyển sang prod | cấu hình Firebase và `.github/workflows/deploy-prod.yml` |

## 9. Tính năng mới (yêu cầu 2026-12-14)

Yêu cầu của chủ dự án. Mới ghi lại kế hoạch, **chưa code**. Phần "hiện trạng" đã đối chiếu với code ở ngày ghi. Ước lượng là thô, cho một người làm toàn thời gian.

### 9.1 Thứ tự đề xuất

| Đợt | Mục | Vì sao | Ước lượng |
|---|---|---|---|
| 1 | F5 Tài khoản trên mobile (lỗi) | Người dùng điện thoại đang không đăng xuất hay xóa dữ liệu được | 1–2 ngày |
| 2 | F2 Giải thích điểm và cấp; F3 Âm thanh đúng/sai | Nhỏ, người học thấy ngay | 2–3 ngày |
| 3 | F6 Khách sau 3 ngày | Cần F5 xong trước | 2–3 ngày |
| Song song | F4 Bài giảng | Việc nội dung, không chặn code | xem F4 |
| 4 | F1 Nghe câu ngắn rồi ghi lại | Cần soạn câu và audio | 1–1,5 tuần code |
| 5 | F9 Thi thử | Phụ thuộc nội dung | 1,5–2 tuần code |
| 6 | F8 Admin, rồi F7 Bảng xếp hạng | Cần quyết định về server | xem từng mục |

### F1 Nghe câu ngắn rồi ghi lại

**Mô tả:** phát một câu tiếng Nhật ngắn, người học ghi lại ở ô bên dưới rồi xem đúng sai. Cho chọn trình độ và chủ đề; trình độ mặc định theo tiến độ hiện tại.

**Hiện trạng:** mỗi từ vựng đã có một câu ví dụ kèm nghĩa (trường `example`), nhưng audio thu sẵn chỉ có cho chữ và từ. Luyện tập chưa có dạng nghe câu.

**Hướng làm:**
- Đặt trong tab Luyện tập, là một chế độ mới.
- Nội dung: `content/sentences/*.json`, mỗi câu có mã, chữ Nhật, romaji, nghĩa, trình độ, chủ đề, audio. Có thể lấy bản nháp từ `example` của từ vựng, nhưng phải rà soát.
- Trình độ: suy từ bài đã học trong lộ trình (không dùng `profile.level`, vì đó chỉ là câu trả lời lúc onboarding). Chỉ đưa câu dùng chữ và từ đã học. Người học đổi được.
- Chủ đề: theo các unit từ vựng (chào hỏi, ăn uống, gia đình…).
- Cách ghi: bản đầu dùng **ghép các mảnh chữ hoặc từ** (chạy tốt trên điện thoại, không cần bàn phím Nhật); có thể thêm gõ romaji hoặc kana sau.
- Chấm: bỏ qua dấu cách và dấu câu, cho nghe lại và phát chậm, chỉ ra chỗ sai.
- Audio: tạo sẵn như phần từ vựng; giọng trình duyệt chỉ là dự phòng.

**Cần chốt:** "ghi lại" là viết lại (đề xuất ở trên) hay **đọc nhắc lại bằng giọng nói** như Repeat Sentence trong thi tiếng Anh? Nếu là nói thì cần quyền micro và nhận dạng giọng nói, độ ổn định trên Safari iOS và trong trình duyệt của Facebook/Zalo là rủi ro lớn; nên coi là tính năng riêng làm sau.

### F2 Giải thích điểm kinh nghiệm và cấp bậc

**Hiện trạng:** Hành trình hiện "Cấp N · X điểm" và "Y điểm nữa lên cấp N+1" nhưng không giải thích ở đâu cả.

**Hướng làm:**
- Mọi chỗ hiện điểm (hai nhãn ở Hành trình, màn hoàn thành bài, tổng kết ôn tập và luyện tập, Recap) bấm được và mở cùng một hộp thoại. Nhãn bấm được cần biểu tượng "thông tin" và vùng chạm tối thiểu 44 px.
- Nội dung hộp thoại: điểm để làm gì; cách kiếm (xong bài 30, mỗi mục ôn nhớ được 2, mỗi câu luyện đúng 3); mỗi 100 điểm lên một cấp; cấp hiện tại và thanh tiến độ.
- Các con số lấy từ `points.*` trong Remote Config, không viết cứng trong câu chữ.
- Component đặt ở `components/`, chữ ở `lib/copy/vi.ts`.

**Cần chốt:** "cấp bậc" có cần tên riêng (ví dụ Tân binh, Người học chăm…) hay giữ số?

**Đã làm (2026-12-16):** `components/ui/points-info.tsx` (`PointsInfoButton`, `PointsInfoDialog`), chữ trong `vi.pointsInfo`, các số lấy từ `points.*`. Nhãn bấm được ở Hành trình (hai nhãn, có khối cấp hiện tại và thanh tiến độ), màn xong bài (+điểm bài học), kết quả Luyện tập, tổng kết ôn tập và Recap (ba màn sau chỉ giải thích cách tính, không hiện cấp). Cấp vẫn là số. e2e: `tests/e2e/points-info.spec.ts`.

### F2b Cấp càng cao càng khó, thêm yếu tố game (đã làm, chờ duyệt PR)

**Mục tiêu (2026-12-17):** càng lên cấp cao thì điểm cần để lên cấp kế tiếp càng nhiều, để việc chinh phục có cảm giác khó và đáng giá. Hiện mỗi cấp luôn cần 100 điểm (`points.per_level`).

**Đường cong đã chọn (kiểu A, tăng đều):** cấp 1 lên cấp 2 cần `base` điểm; mỗi cấp sau cần thêm `step` điểm so với cấp trước. Mặc định `base = 100`, `step = 20`.

- Điểm cần để đi từ cấp n lên cấp n+1: `base + step × (n − 1)`.
- Tổng điểm để đạt cấp L: `base × (L − 1) + step ÷ 2 × (L − 1) × (L − 2)`.
- Mốc với mặc định: cấp 5 = 520 điểm, cấp 10 = 1.620, cấp 20 = 5.320, cấp 30 = 11.020.
- Mốc tham chiếu: 137 bài học cho tối đa khoảng 4.100 điểm, chưa tính ôn tập và luyện tập. Người học đều qua 4 tháng ước tính đạt khoảng cấp 20 đến 25 (ước tính, chưa đo).

**Thay đổi kỹ thuật dự kiến:**
- `lib/journey/levels.ts`: `levelFor(points, { base, step })` vẫn là hàm thuần, trả thêm điểm đã có trong cấp và điểm cần cho cấp này để thanh tiến độ tính đúng. Tính bằng vòng lặp hoặc công thức bậc hai, có test biên (0 điểm, đúng mốc, mốc − 1, `step = 0` phải ra kết quả như hiện tại).
- Remote Config: thêm `points.level_base` (100) và `points.level_step` (20) trong `lib/config/keys.ts` và `defaults.ts`. Giữ `points.per_level` làm giá trị cũ, hoặc đổi tên thành `level_base` và xóa key cũ (chọn khi làm).
- Sửa chỗ dùng `levelFor`: `lib/journey/model.ts`, `components/ui/points-info.tsx`.
- Hộp thoại "Điểm và cấp": thay câu "Cứ mỗi 100 điểm bạn lên một cấp" bằng câu mô tả đường cong ("Cấp càng cao càng cần thêm điểm"), và hiện điểm cần cho cấp tiếp theo.
- Cấp tính từ tổng điểm nên không cần di chuyển dữ liệu. **Tác động:** người dùng cũ có thể thấy cấp thấp đi (ví dụ 380 điểm: cấp 4 hiện tại, cấp 3 theo kiểu A). Cần thông báo trong hộp thoại hoặc chấp nhận vì còn ít người dùng.

**Thêm yếu tố game (đã đồng ý hướng, chờ duyệt thiết kế):**
1. **Danh hiệu theo mốc cấp (đã chọn bộ "game", 2026-12-17).** Cấp vẫn là số, danh hiệu hiện thêm bên cạnh. Tên và mốc nằm trong `lib/copy/vi.ts` và cấu hình, không viết cứng ở màn hình.

   | Mốc cấp | Danh hiệu | Màu nhãn (token sẵn có) |
   |---|---|---|
   | 1–4 | Tân binh | Slate 100 / Slate 700 (nhãn Default) |
   | 5–9 | Lữ khách | Teal 100 / Teal 800 (nhãn Brand) |
   | 10–14 | Kiếm khách | Blue 50 / Blue 700 (nhãn Info) |
   | 15–19 | Cao thủ | Teal 800 đậm / chữ trắng |
   | 20 trở lên | Samurai | Amber 50 / Amber 800 (màu "thành tích", chỉ dành cho danh hiệu cao nhất) |

   Mỗi danh hiệu có biểu tượng riêng (kiểm tra bộ `Icon` khi thiết kế, thiếu thì thêm), để không truyền thông tin chỉ bằng màu. Không thêm màu mới (theo `docs/color-system.md`). Danh hiệu không hứa năng lực tiếng Nhật, chỉ phản ánh mức độ chăm học.
2. **Khoảnh khắc lên cấp.** Hộp chúc mừng ngắn khi lên cấp, nhấn mạnh hơn ở cấp 5, 10, 20. Hiện lúc xong bài học, kết quả luyện tập hoặc tổng kết ôn tập (nơi điểm được cộng). Cần xử lý trường hợp một lần cộng điểm qua nhiều cấp. Hiệu ứng theo `docs/motion-system.md`, tôn trọng "giảm chuyển động".
3. **Thanh tiến độ ở Hành trình** luôn hiện "còn bao nhiêu điểm nữa lên cấp", tính theo đường cong mới.

**Quyết định (2026-12-17):** không chặn cày điểm trong PR này. Học lại một bài vẫn được +30 và luyện tập không giới hạn mỗi ngày. Việc này phải xem lại trước khi bật bảng xếp hạng (F7).

**Quy trình:** kế hoạch đã duyệt; mình dựng bản thiết kế (hộp chúc mừng lên cấp, hộp thoại mới, thanh tiến độ) để bạn duyệt, rồi mới viết code.

**Đã làm:** `lib/journey/levels.ts` (`levelFor(points, {base, step})`, `pointsForLevel`, `levelUpBetween`, `titleIndexFor`, `isMilestone`, thuần, có test), khóa Remote Config `points.level_base` (100), `points.level_step` (20), `level.title_starts` ([1, 5, 10, 15, 20]; thay `points.per_level`). `components/ui/title-badge.tsx` (5 danh hiệu, icon `rank-*`, chỉ dùng token màu có sẵn: badge default, badge brand, info, banner, achievement; không thêm token mới). `components/ui/level-up-dialog.tsx` (bản thường và bản "Danh hiệu mới" ở cấp 5/10/15/20) cùng hook `lib/journey/use-level-up.ts` (đọc tổng điểm trước khi bắt đầu, báo khi xong bài học, Luyện tập, ôn tập; nhảy nhiều cấp chỉ hiện cấp cao nhất). Hộp thoại "Điểm và cấp" và màn Hành trình hiện danh hiệu, thanh tiến độ theo độ dài của cấp, dòng gợi ý danh hiệu kế tiếp. e2e: `tests/e2e/level-up.spec.ts`, cập nhật `journey` và `points-info`.

**Tác dụng phụ đã biết:** người dùng hiện có có thể tụt cấp (ví dụ 380 điểm: cấp 4 thành cấp 3), vì cấp là suy ra từ tổng điểm. Điểm không mất. Chưa chặn cày điểm; xem lại trước F7.


### F3 Âm thanh khi trả lời đúng

**Hiện trạng:** chỉ có phát âm tiếng Nhật (`lib/audio/speak.ts`), không có âm phản hồi.

**Hướng làm:**
- Âm ngắn (dưới 1 giây) khi đúng ở bài học, Luyện tập, thi thử và F1; âm nhẹ, không gắt khi sai; thêm âm mừng khi xong bài.
- Âm tự tạo bằng Web Audio hoặc tệp có giấy phép dùng thương mại.
- Có công tắc tắt trong Cài đặt (thêm vào `profile.display`, sửa schema trong `lib/repo/schemas.ts`).
- Không đè lên giọng đọc đang phát. Màu và biểu tượng đúng/sai giữ nguyên, âm thanh không phải tín hiệu duy nhất.
- Kiểm tra trên iPhone (chế độ im lặng, chỉ phát sau thao tác chạm).

### F4 Soạn bài giảng cho các bài học

**Hiện trạng:** 137 bài. Có bài giảng: toàn bộ 20 bài Hiragana, 20 bài Katakana, trường âm, âm ngắt và toàn bộ 57 bài từ vựng (đến hết "Từ chỉ mức độ và tần suất"). Bài ôn tập (chỉ có câu hỏi) không cần.

| Nhóm | Bài cần soạn | Ghi chú |
|---|---|---|
| Katakana | 0 | Đã soạn đủ (ngày 2026-12-14 và 2026-12-15) |
| Từ vựng (từ bài "Nơi chốn quen thuộc" trở đi, không tính bài ôn tập) | 0 | Bài giảng ngắn: tình huống dùng, mẫu câu, lỗi hay gặp. Ưu tiên trường âm và âm ngắt |
| **Tổng** | **0** | |

Soạn theo [lecture-authoring.md](./lecture-authoring.md), chia đợt 10–20 bài để rà soát được. Toàn bộ cần người rành tiếng Nhật kiểm tra.

### F5 Lỗi: điện thoại không vào được Tài khoản

**Hiện trạng (đã xác nhận trong code, trùng finding K7):** thanh dưới trên mobile chỉ có Trang chủ, Học, Luyện tập, Ôn tập, Hành trình. Cài đặt chỉ có ở sidebar desktop và rail tablet; thẻ tài khoản chỉ ở sidebar desktop. Trên điện thoại chỉ còn đường vòng (liên kết "Mở cài đặt" cuối tab Hành trình dành cho khách, nút đổi mục tiêu ở Recap), nên người đã đăng nhập gần như không tìm thấy đăng xuất và xóa tài khoản. Khách thì không có lối xóa dữ liệu nào trên giao diện.

**Hướng làm:**
- Thêm ảnh đại diện (hoặc biểu tượng) ở góc trên Trang chủ và Hành trình trên mobile, mở Cài đặt. Đề xuất này giữ thanh dưới 5 mục; thêm mục thứ sáu sẽ chật ở 320 px.
- Đầu màn Cài đặt: khối tài khoản (tên, email, hoặc nút đăng nhập Google).
- Đăng xuất và xóa tài khoản đã có trong màn Tài khoản trên mobile, chỉ thiếu lối vào.
- Khách: thêm "Xóa dữ liệu của tôi" (xóa tiến độ và tài khoản ẩn danh).
- e2e ở khung điện thoại: từ Trang chủ đi tới đăng xuất và xóa được.

**Đã làm:** nút biểu tượng tài khoản ở góc trên Trang chủ và Hành trình (chỉ trên mobile), khối tài khoản ở đầu Cài đặt, “Xóa dữ liệu của tôi” cho khách (không yêu cầu đăng nhập lại), e2e `tests/e2e/mobile-account.spec.ts`.

### F6 Khách sau 3 ngày và tính năng cần đăng nhập

**Hiện trạng:** khách dùng không giới hạn; lời mời đăng ký chỉ là thẻ ở Hành trình và sidebar.

**Đề xuất (kết hợp hai ý):**
- Từ ngày thứ 3 kể từ khi tạo hồ sơ: hộp thoại mời đăng nhập Google, đóng được, nhắc lại sau một khoảng. Không chen vào giữa bài học hay phiên ôn.
- Tính năng cần đăng nhập: bảng xếp hạng, thi thử (lưu lịch sử), về sau là đồng bộ nhiều máy. Học, ôn và luyện vẫn mở cho khách.
- Ngưỡng đặt trong Remote Config (`auth.guest_prompt_days` = 3, `auth.guest_prompt_repeat_days`).
- Đăng nhập bằng cách liên kết vào tài khoản ẩn danh (đang làm như vậy), tiến độ giữ nguyên.

**Không nên chặn hẳn:** trình duyệt trong Facebook/Zalo không đăng nhập Google được, chặn cứng sẽ khóa luôn người đến từ bài đăng Facebook. Chặn ở phía client cũng không phải bảo mật.

**Đã chốt và làm (2026-12-14):** hộp thoại đóng được, hiện vào ngày thứ 3, 7 và 15 kể từ lần đầu vào web (`auth.guest_prompt_days`), sau bài học hoặc ở Trang chủ, mở đầu bằng thành quả của người học. Trong trình duyệt của Facebook, Zalo: báo một lần ngay lúc vào. Code: `lib/guest/`, `features/auth/components/guest-prompt.tsx`, `in-app-prompt.tsx`. Chưa làm: khóa tính năng theo đăng nhập (chờ bảng xếp hạng và thi thử).

### F7 Bảng xếp hạng tuần (khi có trên 50 người dùng)

**Hiện trạng:** không có server; điểm do trình duyệt tự ghi, và mỗi người chỉ đọc được dữ liệu của mình.

**Hướng làm:**
- Điều kiện hiện: cờ `feature.leaderboard`, bật tay khi trang admin cho thấy trên 50 tài khoản đã đăng nhập (ngưỡng `leaderboard.min_users`). Khách không tham gia.
- Dữ liệu: `leaderboard/{tuần}/entries/{uid}` gồm tên hiển thị và điểm tuần. Tuần tính theo giờ Việt Nam.
- Quyền riêng tư: người học tự chọn tham gia, được đặt biệt danh, không hiện email. Cập nhật Chính sách riêng tư.
- **Chống gian lận:** nếu trình duyệt tự ghi điểm thì ai cũng sửa được. Rules chỉ giới hạn được một phần. Muốn tin được thì Cloud Functions phải tính điểm (gói Blaze).

**Cần chốt:** chấp nhận bản đầu "cho vui" (không chống gian lận chắc chắn) hay chuyển sang Blaze trước.

Ước lượng: 3–5 ngày (bản đơn giản), hơn 1,5 tuần nếu tính điểm trên server.

### F8 Trang quản trị

**Phạm vi giai đoạn đầu:** biểu đồ người dùng, số liệu nội dung bài học, quản lý người dùng.

**Hướng làm:**
- Route `/admin/`, không lập chỉ mục. Quyền admin bằng custom claim, gán một lần bằng script Admin SDK chạy trên máy chủ dự án. Firestore rules kiểm `request.auth.token.admin`; ẩn giao diện thôi là không đủ.
- Bước 1 (vẫn web tĩnh): tổng người dùng, người mới theo ngày (`createdAt`), danh sách hồ sơ chỉ đọc; số bài, số từ, tỷ lệ đã rà soát lấy từ nội dung. Cần thêm rules cho admin đọc và test.
- Bước 2 (cần Cloud Functions hoặc API server, gói Blaze): email, khóa hoặc xóa tài khoản, số người hoạt động theo ngày được tổng hợp sẵn.
- Lượt truy cập và khách ghé trang nên xem bằng công cụ phân tích có sẵn thay vì tự làm.
- Liên quan: [api-server-plan.md](./api-server-plan.md).

**Cần chốt:** quản lý người dùng gồm những thao tác gì (chỉ xem, khóa, xóa); có nâng lên Blaze không.

Ước lượng: bước 1 khoảng 1 tuần, bước 2 thêm 1–2 tuần.

### F9 Thi thử (mock test)

**Cập nhật 2026-12-18:** đã có báo cáo nghiên cứu cấu trúc, thời gian, cách chấm và dạng câu hỏi N5 tại [jlpt-n5-exam-research.md](./jlpt-n5-exam-research.md) (có ghi chú từng dạng câu hỏi và đề xuất schema); đoạn dưới đây là ghi chú cũ, ưu tiên theo báo cáo (90 phút, 20/40/30, khoảng 67 câu, đậu 80/180 kèm sàn 38/120 và 19/60). Số câu từng dạng cần đối chiếu lại với jlpt.jp khi trang hoạt động.

**Cấu trúc N5 tham khảo** (chưa đối chiếu được với jlpt.jp ở ngày ghi, phải kiểm trước khi code): từ vựng 20 phút; ngữ pháp và đọc 40 phút; nghe 30 phút; tổng 180 điểm, đậu từ 80, có điểm liệt từng phần.

**Hiện trạng:** chưa có bài ngữ pháp (Phase 4) và chưa có nội dung đọc, nghe theo dạng đề.

**Hướng làm:**
- Bản đầu là "kiểm tra theo chặng": Hiragana, Katakana, từ vựng và nghe, có giờ. **Không gọi là thi thử N5** cho tới khi đủ ngữ pháp và đọc.
- Đề trong `content/tests/*.json`, tự soạn. Không sao chép đề JLPT thật (bản quyền).
- Màn làm bài: đồng hồ, chuyển câu, đánh dấu xem lại, không hiện đáp án giữa chừng, nộp bài xong mới có điểm từng phần và giải thích.
- Lưu lịch sử (cần đăng nhập): bộ sưu tập mới dưới `users/{uid}`, phải sửa rules, sao lưu, gộp dữ liệu và xóa tài khoản.
- Rời trang giữa chừng thì làm tiếp được; đáp án nằm trong tệp tải về nên không dùng điểm này để xếp hạng.

### Việc cần chủ dự án chốt

1. F1: viết lại hay đọc nhắc lại?
2. F6: đã chốt hộp thoại đóng được.
3. F7 và F8: có nâng Firebase lên gói Blaze không?
4. F2: đã chọn danh hiệu theo mốc cấp (bộ tên "game": Tân binh, Lữ khách, Kiếm khách, Cao thủ, Samurai; chi tiết ở F2b).
5. Ai rà soát tiếng Nhật cho bài giảng, câu nghe và đề thi.
