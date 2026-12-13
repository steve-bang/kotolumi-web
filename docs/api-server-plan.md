# BoostJuku – Kế hoạch chuyển sang API server (Next.js)

Trạng thái: **Đề xuất, chưa triển khai** (2026-12-11). Thay đổi này đảo nguyên tắc "client-first" trong [tech-stack.md](./tech-stack.md): trình duyệt hiện đọc và ghi Firestore trực tiếp, kế hoạch này đưa mọi truy cập dữ liệu qua API của Next.js. Mô hình dữ liệu giữ nguyên ([firebase-architecture.md](./firebase-architecture.md)).

## 1. Mục tiêu và phi mục tiêu

**Mục tiêu**
- Trình duyệt không gọi Firestore (và về sau không gọi cả Firebase Auth). Không còn cấu hình Firestore, rules hay SDK dữ liệu ở client.
- Một nơi duy nhất kiểm tra dữ liệu, phân quyền, giới hạn tần suất và ghi nhật ký (hiện rải ở Security Rules và client).
- Hợp đồng API rõ ràng, có kiểu, có phiên bản, có test; client chỉ biết hợp đồng, không biết Firestore.
- Cấu hình nhạy cảm chỉ nằm ở server (biến môi trường không có tiền tố `NEXT_PUBLIC_`).

**Phi mục tiêu**
- Không đổi mô hình dữ liệu Firestore, thuật toán ôn tập, nội dung bài học (vẫn là JSON tĩnh trên CDN, xem mục 11).
- Không làm API công khai cho bên thứ ba ở giai đoạn này (chỉ phục vụ chính web app).
- Không gộp tài khoản khách (đã nằm trong danh sách chờ riêng).

## 2. Cái giá phải chấp nhận (đọc trước khi duyệt)

| Thay đổi | Hệ quả | Cách giảm |
|---|---|---|
| Bỏ `output: 'export'` | Hết web tĩnh. Phải chạy Node server, cần gói **Blaze** và dịch vụ chạy server | Chọn Firebase App Hosting hoặc Cloud Run (mục 3, quyết định D1) |
| Hết Firestore offline persistence | App hiện học, ôn và lưu tiến độ khi mất mạng nhờ cache của SDK | Tự xây hàng đợi ghi và bộ nhớ đệm đọc (mục 8). **Đây là phần rủi ro và tốn công nhất** |
| Mỗi thao tác thêm một vòng mạng | Độ trễ tăng, đặc biệt trên mạng di động | Optimistic UI, gộp ghi, đặt server cùng vùng Firestore `asia-southeast1` |
| Cold start và chi phí server | Khi lưu lượng thấp, request đầu chậm | `minInstances` 0 hoặc 1 tùy ngân sách; cache ở CDN cho phần tĩnh |
| Firebase Auth vẫn cần `NEXT_PUBLIC_*` ở giai đoạn A | Đăng nhập ẩn danh, Google, liên kết tài khoản là việc của SDK ở client | Giai đoạn B chuyển cả Auth ra server (mục 10) |

> Điều cần nói thẳng: chuyển sang API server **không làm tăng bảo mật** nếu rules và API đều làm đúng. Cái nó mang lại là kiểm soát tập trung, bỏ phụ thuộc SDK ở client và khả năng thêm logic (giới hạn tần suất, chống gian lận, việc nền). Nếu mục tiêu duy nhất là giấu key, hãy dùng khóa API giới hạn domain và App Check (xem `deployment.md`); chi phí rẻ hơn nhiều.

## 3. Quyết định kiến trúc (ADR rút gọn)

| # | Quyết định | Lựa chọn đề xuất | Phương án khác | Lý do |
|---|---|---|---|---|
| D1 | Nơi chạy server | **Firebase App Hosting** (Next.js, gói Blaze, region `asia-southeast1`) | Cloud Run tự cấu hình; Vercel | Cùng hệ Firebase, secret qua Secret Manager, không quản lý container. Cloud Run nếu cần kiểm soát sâu hơn |
| D2 | Truy cập dữ liệu ở server | **Firebase Admin SDK** (Application Default Credentials, không dùng tệp khóa JSON) | REST | Quyền theo service account của môi trường, không có khóa để lộ |
| D3 | Xác thực | Client đăng nhập bằng Firebase Auth, đổi ID token lấy **session cookie** (`httpOnly`, `Secure`, `SameSite=Lax`) qua `POST /api/v1/auth/session` | Gửi ID token qua `Authorization: Bearer` | Cookie hợp với SSR và không để token trong JS. Cần chống CSRF (mục 7) |
| D4 | Kiểu API | **REST + JSON**, tài nguyên theo `/me/...`, `uid` lấy từ phiên, không bao giờ từ URL hay body | GraphQL, tRPC, Server Actions | Ít phụ thuộc, dễ cache, dễ test, dễ ghi tài liệu. Server Actions không phù hợp cho client offline cần hàng đợi |
| D5 | Hợp đồng | Schema **Zod** dùng chung ở `lib/contracts`, sinh **OpenAPI** từ đó | Viết tay OpenAPI | Một nguồn sự thật, kiểu suy ra tự động, đã dùng Zod trong repo |
| D6 | Firestore Rules | Chuyển sang **từ chối tất cả** (`allow read, write: if false`) khi xong giai đoạn 4 | Giữ rules cũ song song | Lớp phòng thủ thứ hai: lỡ lộ khóa web cũng không đọc ghi được |
| D7 | Offline | Hàng đợi ghi (outbox) trong IndexedDB + cache đọc, giữ hợp đồng `syncInBackground` của UI | Bỏ offline | Đây là điểm bán hàng của app học trên di động |
| D8 | Cấu hình client | `GET /api/v1/config` trả giá trị đã lọc từ Remote Config (đọc bằng Admin SDK) | Giữ Remote Config client SDK | Bỏ SDK và `NEXT_PUBLIC_*` cho cấu hình |

### 3.1 Điều kiện từ Next.js 16.5.1 (đã đối chiếu `node_modules/next/dist/docs`)

- `output: 'export'` **không dùng được** với kế hoạch này: bản tĩnh không hỗ trợ `cookies()`, `headers()` và Route Handler đọc `Request`; chỉ `GET` kèm `dynamic = 'force-static'` mới chạy ([static-exports](../node_modules/next/dist/docs/app/guides/static-exports.md)). Phải bỏ `output: 'export'`.
- Route Handler (`route.ts`) nhận `NextRequest`; **`params` là `Promise`** (`const { lessonCode } = await ctx.params`), dùng helper kiểu toàn cục `RouteContext<'/...'>`. Hàm bọc `route()` ở mục 6 phải `await` params.
- Route Handler **không cache theo mặc định**; không đặt `dynamic = 'force-static'` cho endpoint dữ liệu người dùng. Với phản hồi `Cache-Control: public`, CDN có thể bỏ qua kiểm tra xác thực và giới hạn tần suất, nên chỉ `/config` được `public`.
- `middleware` đã đổi tên thành **`proxy.ts`** (cùng cấp `app/`). Dùng cho tiêu đề bảo mật/CSP (nonce) và tiền kiểm phiên nhẹ (có cookie hay không); **việc xác minh phiên thật nằm ở `route()`**, không phụ thuộc Proxy (tài liệu khuyên không dựa vào module hay biến toàn cục chia sẻ với Proxy).
- Cookie đặt bằng `cookies()` từ `next/headers` (async) hoặc header `Set-Cookie`.
- Hướng dẫn tham khảo trong repo: `guides/backend-for-frontend.md` (rate limiting, xác minh payload, bảo vệ tài nguyên), `guides/data-security.md`, `guides/authentication.md`, `guides/content-security-policy.md`, `guides/self-hosting.md`.
- Khi bắt đầu viết mã, đọc lại các tệp trên trước (đã ghi trong `AGENTS.md`), vì Next ở bản này có thay đổi phá vỡ so với kiến thức cũ.

## 4. Cấu trúc mã

```text
app/api/v1/**/route.ts        # Mỏng: parse, gọi service, trả kết quả. Không logic nghiệp vụ
server/                       # Chỉ chạy ở server, mọi tệp bắt đầu bằng `import 'server-only'`
  http/                       # withAuth, withErrors, withRateLimit, withIdempotency, problem(), requestId
  services/                   # Use case: profile.service, review.service, ... (thuần, dễ test)
  repositories/               # Firestore Admin (một tệp mỗi tài nguyên), chuyển Timestamp <-> ISO
  config/env.ts               # Đọc và kiểm tra biến môi trường bằng Zod, lỗi lúc khởi động nếu thiếu
lib/contracts/                # Zod schema + kiểu dùng chung client và server (không import firebase)
lib/api/                      # Client HTTP: fetch bọc, mapApiError, outbox, cache đọc
lib/repo/                     # GIỮ tên và chữ ký hàm hiện có; ruột đổi từ Firestore sang lib/api
```

Quy tắc phụ thuộc (thêm vào `conventions.md`, kiểm bằng ESLint `no-restricted-imports`):
- `features/*` và `components/*` không import `server/*` hay `firebase-admin`.
- `server/*` không import `features/*`, không import SDK Firebase phía client.
- `route.ts` chỉ import `server/http` và `server/services`; `services` chỉ import `repositories` qua interface (tiêm phụ thuộc để test bằng bản giả).
- `lib/contracts` không import gì ngoài `zod`.

Cách chuyển an toàn: **mẫu adapter (strangler)**. `lib/repo/*` hiện là cổng mà UI dùng. Ta tách cổng thành interface, thêm bản cài đặt HTTP cạnh bản Firestore, chọn bản bằng một cờ, rồi xóa bản Firestore khi xong. UI gần như không phải sửa.

## 5. Thiết kế API

### 5.1 Quy ước

- Đường dẫn: `/api/v1/...`, danh từ số nhiều, chữ thường, gạch ngang. Phiên bản nằm trong URL; thay đổi phá vỡ thì lên `v2`, `v1` giữ tối thiểu một chu kỳ phát hành.
- JSON camelCase. Thời gian là **ISO 8601 UTC** (`2026-12-11T13:00:00Z`), ngày học là `YYYY-MM-DD` theo múi giờ người học. Không lộ kiểu `Timestamp` của Firestore.
- Phương thức: `GET` đọc (an toàn, cache được), `PUT` ghi đè một tài nguyên theo mã (idempotent tự nhiên), `PATCH` sửa một phần, `POST` tạo hoặc thực hiện hành động, `DELETE` xóa.
- Mã trạng thái: `200`, `201` (kèm `Location`), `204`, `400` (cú pháp), `401`, `403`, `404`, `409` (xung đột), `413`, `422` (sai nghiệp vụ hoặc schema), `429` (kèm `Retry-After`), `5xx`.
- Danh sách: phân trang bằng **cursor** (`?limit=50&cursor=...`), phản hồi `{ "items": [...], "nextCursor": "..." | null }`. `limit` có trần cấu hình.
- Mọi phản hồi có `X-Request-Id`; nếu client gửi `X-Request-Id` hợp lệ thì dùng lại để lần vết.
- Phản hồi dữ liệu người dùng: `Cache-Control: private, no-store`. Chỉ `/config` được cache ngắn (`max-age` cấu hình).
- Ghi (mọi `POST` có tác dụng phụ và `PATCH`) nhận header `Idempotency-Key` (UUID v4 do client sinh một lần cho mỗi thao tác). Server lưu kết quả 24 giờ và trả lại nguyên bản khi gặp lại. Bắt buộc với thao tác **cộng dồn** (ví dụ cộng phút học), vì hàng đợi có thể gửi lại.

### 5.2 Định dạng lỗi (RFC 9457, `application/problem+json`)

```json
{
  "type": "https://boostjuku.com/problems/validation-failed",
  "title": "Dữ liệu không hợp lệ",
  "status": 422,
  "code": "validation_failed",
  "detail": "Trường stepIndex phải từ 0 đến 20.",
  "errors": [{ "path": "stepIndex", "message": "Phải <= 20" }],
  "requestId": "01JF..."
}
```

- `code` là chuỗi ổn định cho client xử lý (`unauthenticated`, `forbidden`, `not_found`, `validation_failed`, `conflict`, `rate_limited`, `payload_too_large`, `internal`). Client ánh xạ `code` sang chuỗi trong `lib/copy/vi.ts` (thay `mapFirebaseError`).
- Không bao giờ trả stack trace, đường dẫn Firestore hay thông báo của SDK. Lỗi chưa biết trả `500` với `code: internal` và chỉ ghi chi tiết vào nhật ký.

### 5.3 Danh sách endpoint

Tất cả (trừ `config`, `health`, `auth/session`) yêu cầu phiên hợp lệ. Cột "Thay thế" là hàm hiện có ở `lib/repo`.

| Phương thức và đường dẫn | Mục đích | Thay thế |
|---|---|---|
| `GET /health` | Kiểm tra sống (không đụng Firestore); `GET /health/ready` kiểm tra Firestore | |
| `GET /config` | Cấu hình client đã lọc từ Remote Config, có phiên bản | `remote-config.ts` |
| `POST /auth/session` | Đổi ID token lấy session cookie. Chống tấn công: chỉ nhận token mới đăng nhập (`auth_time` gần đây) | |
| `DELETE /auth/session` | Đăng xuất, xóa cookie, thu hồi phiên | `signOutUser` |
| `GET /me` | Hồ sơ và cài đặt (tạo mặc định nếu chưa có, nhận múi giờ qua header `X-Time-Zone`) | `getOrCreateProfile` |
| `PATCH /me` | Sửa hồ sơ, cài đặt, nhắc học, hiển thị | `updateProfile` |
| `POST /me/onboarding/completion` | Hoàn tất làm quen | `completeOnboarding` |
| `GET /me/progress` | Tiến độ mọi bài | `listProgress` |
| `GET /me/progress/{lessonCode}` | Tiến độ một bài | `getProgress` |
| `PUT /me/progress/{lessonCode}` | Lưu bước đang học `{ stepIndex }` | `saveStep` |
| `POST /me/progress/{lessonCode}/completion` | Hoàn thành bài `{ correct, total }` (idempotent) | `completeLesson` |
| `GET /me/items?dueBefore=...&limit=&cursor=` | Danh sách mục ôn tập | `listItems` |
| `PUT /me/items/{code}` | Ghi trạng thái một mục sau khi chấm | `saveItem` |
| `POST /me/items:ensure` | Tạo các mục còn thiếu `{ codes[], firstIntervalHours }` (không đặt lại lịch của mục đã có) | `ensureItems`, `flushQueuedItems` |
| `GET /me/days?from=&to=` | Ngày học trong khoảng | `listDays`, `getActiveDaysSince`, `getMinutesOn` |
| `POST /me/days/{day}/activity` | Cộng hoạt động `{ kind: lesson | review, minutes, points }` (**bắt buộc** `Idempotency-Key`) | `recordLessonDay`, `recordReviewStep` |
| `GET /me/sessions?from=&to=` | Phiên ôn và luyện tập đã xong | `listSessionsBetween` |
| `POST /me/sessions` | Ghi một phiên đã xong | `saveSession` |
| `GET /me/situations` | Tình huống Đời thường đã xong | `listFinishedSituations` |
| `PUT /me/situations/{code}` | Đánh dấu xong một tình huống | `finishSituation` |
| `GET /me/export` | Tải toàn bộ dữ liệu (JSON có `schemaVersion`, checksum) | `readBackupData` |
| `POST /me/import` | Khôi phục (kiểm `schemaVersion`, checksum, tối đa 5 MB, tùy chọn `mode=replace|merge`) | `writeBackupData` |
| `DELETE /me` | Xóa tài khoản và mọi dữ liệu (cần phiên mới đăng nhập lại) | `deleteAllUserData`, `deleteAuthUser` |

Ghi chú thiết kế:
- Giữ `PUT /me/items/{code}` là **ghi đè theo mã**, vì client đã tính xong trạng thái Leitner. Nếu sau này đổi sang FSRS, server mới nên tự tính từ `{ grade, answeredAt }`; để dành cho `v2`.
- Xung đột nhiều thiết bị: server giữ bản có `lastReviewAt` mới hơn (last-write-wins có điều kiện, trong transaction); với `days` dùng `FieldValue.increment` và `Idempotency-Key`, không bao giờ ghi đè số.
- Ngày học (`{day}`) do client tính theo múi giờ người học; server chỉ kiểm tra nằm trong ±1 ngày quanh giờ server (cấu hình `api.day_skew_days`) để chặn ghi lùi hay tương lai tùy tiện.
- Các giới hạn hiện nằm trong Rules (`stepIndex <= 20`, `total <= 500`, `box <= 20`...) được **chuyển nguyên sang schema Zod** ở `lib/contracts`, và số cụ thể lấy từ cấu hình, không hard-code.

## 6. Mã mẫu của một route (chuẩn viết)

```ts
// app/api/v1/me/progress/[lessonCode]/route.ts
import { route } from '@/server/http/route';
import { saveStepBody, lessonCodeParam } from '@/lib/contracts/progress';
import { progressService } from '@/server/services';

export const PUT = route({
  auth: 'required',
  params: lessonCodeParam,
  body: saveStepBody,
  rateLimit: 'write',
  handler: async ({ uid, params, body }) => {
    await progressService.saveStep(uid, params.lessonCode, body.stepIndex);
    return { status: 204 };
  },
});
```

`route()` nhận `(request, ctx)` theo chữ ký của Next và tự `await ctx.params` trước khi kiểm tra bằng Zod, nên handler nhận `params` đã được kiểm tra, không phải `Promise`.

`route()` (trong `server/http`) lo: xác thực phiên, kiểm tra CSRF, parse và kiểm tra `params/query/body` bằng Zod, giới hạn kích thước body, giới hạn tần suất, idempotency, ghi nhật ký có `requestId`, và chuyển mọi lỗi thành `problem+json`. Handler chỉ có logic gọi service, nên mỗi route vài dòng và test được bằng cách gọi `handler` với bản service giả.

## 7. Bảo mật

| Hạng mục | Cách làm |
|---|---|
| Xác thực | Session cookie của Firebase (`createSessionCookie`, thời hạn cấu hình), kiểm tra bằng `verifySessionCookie(cookie, checkRevoked)`; thu hồi khi đổi mật khẩu hoặc đăng xuất mọi nơi |
| Phân quyền | `uid` chỉ lấy từ phiên. Mọi truy vấn Firestore bắt đầu từ `users/{uid}`; không có endpoint nhận `uid` từ client |
| CSRF | Cookie `SameSite=Lax` cộng với bắt buộc header `X-Requested-With: kotolumi` và kiểm `Origin`/`Sec-Fetch-Site` cho mọi phương thức khác `GET` |
| Kiểm tra đầu vào | Zod ở biên, `strict()` (từ chối trường lạ), giới hạn độ dài và kích thước body (mặc định 64 KB, `/me/import` 5 MB), từ chối `Content-Type` sai |
| Giới hạn tần suất | Theo `uid` và theo IP, nhóm `read`/`write`/`auth` với hạn mức lấy từ cấu hình. Bộ đếm lưu ở kho dùng chung (không dùng bộ nhớ tiến trình vì chạy nhiều instance); trả `429` kèm `Retry-After` |
| Tiêu đề bảo mật | Đặt ở `proxy.ts`: CSP chặt với nonce theo từng request (kéo theo trang phải render động; cân nhắc `next.config` `headers` nếu muốn giữ trang tĩnh), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS; không bật CORS (cùng nguồn) |
| Bí mật | Chỉ ở Secret Manager hoặc ADC; không có khóa service account trong repo hay biến CI. `server/config/env.ts` kiểm tra biến bắt buộc lúc khởi động |
| Nhật ký | JSON có cấu trúc (`pino`): `requestId`, `uid` băm, `route`, `status`, `latencyMs`. Không ghi email, mật khẩu, nội dung bản sao lưu |
| Chống lạm dụng | App Check (reCAPTCHA) xác minh ở server cho `auth/session` và các route ghi; bật sau khi ổn định |
| Phụ thuộc | `npm audit` và Dependabot trong CI |

## 8. Offline và độ tin cậy (phần khó nhất)

Hợp đồng hiện nay: UI **không bao giờ chờ** ghi, gọi `syncInBackground(write)` và hiện dải báo lỗi nếu cuối cùng bị từ chối. Giữ nguyên hợp đồng này; chỉ thay ruột.

1. **Outbox** (`lib/api/outbox.ts`, IndexedDB): mỗi lần ghi tạo một bản ghi `{ id (Idempotency-Key), method, path, body, createdAt, attempts, state }`. Gọi `sendOrQueue()`: thử gửi ngay; mất mạng hoặc `5xx`/`429` thì giữ lại và thử lại với backoff lũy tiến có jitter (trần cấu hình), khi có sự kiện `online` hoặc khi mở app.
2. **Thứ tự**: bản ghi cùng khóa tài nguyên (cùng `lessonCode`, cùng `item code`) gộp lại, chỉ gửi bản mới nhất; bản khác tài nguyên gửi song song, có trần số request đồng thời.
3. **Lỗi vĩnh viễn** (`4xx` trừ `408/409/429`): bỏ khỏi hàng đợi, ghi `syncError` để dải báo lỗi hiện (tận dụng `sync-state.ts`).
4. **Đọc**: bộ nhớ đệm stale-while-revalidate (SWR hoặc TanStack Query) lưu vào IndexedDB, nên mở app khi offline vẫn thấy dữ liệu lần cuối. Phiên ôn tập có thể chạy hoàn toàn từ cache và gửi kết quả sau.
5. **Optimistic UI**: sau khi ghi vào outbox, cập nhật cache cục bộ ngay; khi server trả lại bản chuẩn thì hòa trộn.
6. **Đăng xuất hoặc đổi tài khoản**: xóa cache và outbox của `uid` cũ (khác với hiện nay: SDK giữ theo `uid`).
7. **Hết phiên khi offline**: không đẩy người dùng ra; giữ outbox và hỏi đăng nhập lại khi có mạng, sau đó gửi tiếp.
8. Dữ liệu bài học (JSON tĩnh, nhiều phiên bản) vẫn do trình duyệt cache như hiện nay (service worker ở Giai đoạn 7 của kế hoạch chung).

Tiêu chí: bộ e2e offline hiện có (`offline.spec.ts`) phải xanh với bản HTTP, cộng thêm kịch bản "học offline, đóng tab, mở lại có mạng thì tiến độ lên server đúng một lần".

## 9. Kiểm thử

| Lớp | Công cụ | Nội dung |
|---|---|---|
| Hợp đồng | Vitest | Mỗi schema Zod: ca hợp lệ, trường thiếu, trường lạ, vượt giới hạn. Snapshot OpenAPI để phát hiện thay đổi phá vỡ |
| Service | Vitest + repository giả | Logic nghiệp vụ: giới hạn ngày học, cộng dồn, last-write-wins |
| Route | Vitest gọi trực tiếp `handler` với `Request` | 401, 403, 422, 429, 409, idempotency (gửi hai lần ra cùng kết quả), CSRF |
| Repository | Vitest + Firestore Emulator | Chuyển đổi `Timestamp` <-> ISO, transaction, `increment` |
| Client | Vitest | Outbox: gộp, thử lại, lỗi vĩnh viễn, đăng xuất xóa hàng đợi |
| E2E | Playwright (chạy với `next start` thay vì `out/`) | Toàn bộ kịch bản hiện có; thêm kịch bản offline gửi lại |
| Rules | `test:rules` | Sau giai đoạn 4: khẳng định mọi truy cập trực tiếp bị từ chối |
| Tải | k6, ngắn | Ngưỡng p95 của `GET /me/items` và `PUT /me/items/{code}`; kiểm tra giới hạn tần suất |

## 10. Cấu hình và biến môi trường

Server (Secret Manager hoặc biến môi trường của App Hosting; **không** có `NEXT_PUBLIC_`):

| Biến | Dùng cho |
|---|---|
| `GOOGLE_CLOUD_PROJECT`, `FIREBASE_PROJECT_ID` | Project (credentials lấy từ ADC của môi trường) |
| `SESSION_COOKIE_NAME`, `SESSION_MAX_AGE_DAYS` | Phiên |
| `RATE_LIMIT_*` | Hạn mức mỗi nhóm route |
| `APP_ORIGIN` | Kiểm `Origin` và đặt cookie |
| `LOG_LEVEL` | Nhật ký |

Giai đoạn A: Auth ở client vẫn cần `NEXT_PUBLIC_FIREBASE_API_KEY`, `..._AUTH_DOMAIN`, `..._PROJECT_ID`, `..._APP_ID`. Chúng chỉ phục vụ **đăng nhập**, không cho truy cập dữ liệu (vì rules đã khóa).

Giai đoạn B (tùy chọn, nếu thật sự muốn client không giữ khóa nào): chuyển đăng nhập ra server.
- Email/mật khẩu: server gọi Identity Toolkit REST bằng khóa lưu ở server.
- Google: luồng OAuth phía server (redirect), đổi `code` lấy ID token rồi tạo session cookie.
- Ẩn danh và nâng cấp thành tài khoản thật: server tạo người dùng ẩn danh và liên kết bằng Admin SDK; luồng quên mật khẩu và xác minh email do server gọi REST.
- Giai đoạn này lớn và tự xây lại nhiều thứ SDK đã làm; chỉ làm khi có lý do rõ ràng.

## 11. Triển khai

- Bỏ `output: 'export'` (bắt buộc, xem 3.1) và (nếu muốn) `trailingSlash`; thêm `proxy.ts` cho tiêu đề bảo mật; `firebase.json` chuyển phần Hosting sang App Hosting (`apphosting.yaml`, region `asia-southeast1`, `minInstances`, `maxInstances`, `concurrency` lấy từ cấu hình).
- Nội dung bài học (`/content/v{hash}/...`) vẫn là tệp tĩnh trong `public/`, được CDN cache vĩnh viễn như hiện nay; không đi qua API.
- CI: thêm bước `next build` (không export), chạy e2e với `next start`, deploy qua App Hosting; thêm kiểm tra không có biến `NEXT_PUBLIC_*` ngoài danh sách cho phép.
- Giám sát: Cloud Logging và Error Reporting, cảnh báo cho tỷ lệ `5xx`, p95 độ trễ và `429` bất thường; cảnh báo ngân sách.
- Rollback: App Hosting giữ bản phát hành cũ; cờ `api.enabled` cho phép quay về bản Firestore trực tiếp trong giai đoạn chuyển (xóa ở giai đoạn 4).

## 12. Lộ trình triển khai

Mỗi giai đoạn tự nó triển khai được và quay lui được.

| GĐ | Nội dung | Việc chính | Nghiệm thu |
|---|---|---|---|
| 0 | Quyết định và nền | Chốt D1 và các câu hỏi mở (mục 13). Dựng `server/http` (`route`, lỗi, request id, env), `lib/contracts`, `/health`, `/config`, nhật ký. CI build có server. Quy tắc ESLint phụ thuộc | `GET /health` chạy trên môi trường dev; test hạ tầng xanh |
| 1 | Phiên và hồ sơ | `POST/DELETE /auth/session`, CSRF, `GET/PATCH /me`, onboarding. Adapter HTTP cho `profile.repo` sau cờ `api.enabled` | Đăng nhập, làm quen, cài đặt chạy qua API; e2e auth, onboarding, habit xanh |
| 2 | Học và ôn tập | `progress`, `items` (kèm `ensure`), `days/activity` (idempotency), `sessions`, `situations`. Adapter cho từng repo | e2e lesson, review, practice, journey, real-life xanh với cờ bật |
| 3 | Offline | Outbox, cache đọc, thử lại, lỗi vĩnh viễn, dọn khi đăng xuất. Bỏ persistence của Firestore ở client | e2e offline xanh; kịch bản gửi lại đúng một lần |
| 4 | Sao lưu, xóa tài khoản, khóa dữ liệu | `export`, `import`, `DELETE /me`. Chuyển rules sang từ chối tất cả; xóa `lib/firebase/firestore.ts`, SDK Firestore khỏi bundle; bỏ cờ `api.enabled` | Test rules khẳng định từ chối trực tiếp; bundle nhỏ đi; toàn bộ e2e xanh |
| 5 | Cứng hóa | Giới hạn tần suất, App Check, CSP, tải thử, bảng điều khiển và cảnh báo | Chạy tải đạt ngưỡng; kiểm thử bảo mật cơ bản (CSRF, IDOR, vượt kích thước) đạt |
| 6 (tùy chọn) | Auth ra server | Mục 10, giai đoạn B | Client không còn biến `NEXT_PUBLIC_FIREBASE_*` |

Ước lượng thô cho một người: GĐ0 2–3 ngày, GĐ1 3 ngày, GĐ2 5 ngày, GĐ3 4–6 ngày, GĐ4 3 ngày, GĐ5 3 ngày; GĐ6 5–8 ngày. Tổng khoảng 20–25 ngày làm việc cho GĐ0–5.

## 13. Câu hỏi cần bạn chốt trước khi bắt đầu

1. **Nơi chạy server:** App Hosting (đề xuất), Cloud Run hay Vercel? Chấp nhận gói Blaze và chi phí chạy server không?
2. **Mức quan trọng của offline:** bắt buộc học được khi mất mạng (giữ GĐ3 đầy đủ), hay chấp nhận "cần mạng, chỉ giữ được bản đang mở" (bỏ GĐ3, tiết kiệm 4–6 ngày)?
3. **Mục tiêu thật sự:** giấu cấu hình, kiểm soát tập trung hay chuẩn bị tính năng cần server (nhắc học, bảng xếp hạng)? Câu trả lời quyết định có làm GĐ6 hay không.
4. **Dữ liệu cũ:** không đổi mô hình nên không cần di chuyển dữ liệu; xác nhận không có yêu cầu API công khai cho ứng dụng di động riêng sau này (nếu có, thiết kế `v1` nên thêm xác thực Bearer ngay từ đầu).
5. **Giới hạn tần suất:** chọn kho đếm dùng chung (Firestore, Memorystore hay dịch vụ ngoài như Upstash) theo ngân sách.

## 14. Rủi ro

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| Hồi quy offline (mất tiến độ khi mạng chập chờn) | Cao | Outbox có test kỹ, `Idempotency-Key`, e2e mất mạng giữa chừng, chuyển dần bằng cờ |
| Cộng dồn ngày học bị đếm đôi khi gửi lại | Trung bình | Idempotency bắt buộc cho `days/activity`, test gửi hai lần |
| Độ trễ cao trên mạng di động | Trung bình | Optimistic UI, gộp ghi, cùng vùng với Firestore, đo p95 ở GĐ5 |
| Chi phí tăng bất ngờ (server, request) | Trung bình | `maxInstances`, giới hạn tần suất, cảnh báo ngân sách |
| Lệch hợp đồng client và server | Thấp | Schema dùng chung, snapshot OpenAPI, test hợp đồng trong CI |
| Phiên và Auth ở trình duyệt chặn cookie bên thứ ba | Thấp | Cùng nguồn (first-party), `SameSite=Lax`; kiểm Safari/iOS ở GĐ1 |
