# BoostJuku – Quy ước và cấu trúc thư mục

Bản sao Markdown của mục 2.1–2.7 trong tài liệu "Kế hoạch implement end to end (MVP)". Mọi file mới phải đặt đúng chỗ theo cây dưới đây. Nếu cần chỗ mới thì sửa tài liệu này trước.

## 1. Cấu trúc thư mục

```
kotolumi-web/
├─ .github/workflows/          ci.yml, deploy-preview.yml, deploy-prod.yml
├─ app/                        Next.js App Router. Chỉ routing và ghép trang, không chứa logic
│  ├─ (public)/                trang công khai, render tĩnh
│  │  ├─ page.tsx              landing
│  │  ├─ terms/page.tsx
│  │  └─ privacy/page.tsx
│  ├─ (app)/                   khu vực học, client component, cần Firebase
│  │  ├─ layout.tsx            AppShell: BottomNav / RailNav / Sidebar theo breakpoint
│  │  ├─ home/page.tsx
│  │  ├─ roadmap/page.tsx
│  │  ├─ lesson/[code]/page.tsx        generateStaticParams đọc từ content/ lúc build
│  │  ├─ review/page.tsx
│  │  ├─ practice/page.tsx
│  │  ├─ journey/page.tsx
│  │  ├─ real-life/page.tsx
│  │  ├─ real-life/[group]/page.tsx
│  │  └─ settings/page.tsx
│  ├─ onboarding/              welcome, level, scripts, goal, display, ready
│  ├─ auth/                    login, register, forgot, action (xử lý oobCode)
│  ├─ not-found.tsx
│  ├─ error.tsx
│  ├─ layout.tsx
│  └─ globals.css
├─ features/                   mỗi tính năng một thư mục: UI + hook + schema riêng
│  ├─ onboarding/              components/, hooks/, schema.ts
│  ├─ lesson/
│  ├─ review/
│  ├─ practice/
│  ├─ journey/
│  ├─ real-life/
│  ├─ auth/
│  └─ settings/
├─ components/                 dùng chung, không biết nghiệp vụ
│  ├─ ui/                      shadcn: button, input, dialog, switch, toast, tabs, skeleton
│  ├─ layout/                  app-shell, bottom-nav, rail-nav, sidebar, page-header
│  ├─ feedback/                empty-state, error-state, offline-banner, skeletons/
│  └─ jp/                      kana-card, stroke-order, audio-button
├─ lib/                        logic thuần và tích hợp. Không import từ app/, features/, components/
│  ├─ firebase/                app.ts, auth.ts, firestore.ts, remote-config.ts, app-check.ts, paths.ts
│  ├─ repo/                    profile.repo.ts, progress.repo.ts, items.repo.ts, sessions.repo.ts,
│  │                           days.repo.ts, real-life.repo.ts, index.ts
│  ├─ srs/                     leitner.ts, select-due.ts, types.ts
│  ├─ streak/                  compute.ts
│  ├─ content/                 loader.ts, manifest.ts, types.ts
│  ├─ config/                  keys.ts, defaults.ts, use-config.ts
│  ├─ export/                  export.ts, import.ts, schema.ts
│  ├─ errors/                  app-error.ts, map-firebase-error.ts
│  ├─ copy/                    vi.ts (mọi chuỗi hiển thị cho người dùng, gom theo tính năng)
│  ├─ time/                    local-date.ts
│  └─ utils/                   hàm nhỏ dùng chung (cn, format, ...)
├─ stores/                     Zustand: ui.store.ts, session.store.ts
├─ design-system/tokens/       token thiết kế: màu, chữ, spacing, radius, elevation, motion (docs/color-system.md, design-foundation.md, motion-system.md)
├─ content/                    nguồn nội dung học (JSON)
│  └─ scripts/  characters/  lessons/  questions/  words/  real-life/
├─ public/                     assets/, audio/, icons/ (build sinh thêm content/v{n}/ và manifest.json)
├─ firebase/                   firestore.rules, firestore.indexes.json, remoteconfig.template.json,
│                              firebase.json, .firebaserc
├─ scripts/                    build-content.ts, validate-content.ts, seed-emulator.ts
├─ tests/
│  ├─ rules/                   test Security Rules với Emulator
│  └─ e2e/                     Playwright theo luồng
├─ design/                     canvas thiết kế
├─ docs/                       tài liệu
├─ .env.example
├─ next.config.ts   tailwind.config.ts   tsconfig.json   eslint.config.mjs
├─ .prettierrc      vitest.config.ts     playwright.config.ts
└─ package.json
```

Unit test đặt cạnh file được test (`leitner.ts` và `leitner.test.ts`), không gom vào thư mục `tests/`.

**Hướng phụ thuộc (bắt buộc):**

- `app/` gọi `features/`, `components/`, `lib/`.
- `features/` gọi `components/`, `lib/`, `stores/`. **Không import `features/` khác.** Cần dùng chung thì đưa xuống `lib/` hoặc `components/`.
- `components/` gọi `lib/utils` và `components/ui`. Không biết Firestore hay nghiệp vụ.
- `lib/` độc lập. Chỉ `lib/repo/` được gọi `lib/firebase/`. Thuật toán (`lib/srs`, `lib/streak`) là hàm thuần, không import Firebase.
- ESLint chặn vi phạm bằng `no-restricted-imports`.

## 2. Quy ước đặt tên

| Đối tượng | Quy ước | Ví dụ |
|---|---|---|
| Tên file, thư mục | kebab-case | `kana-card.tsx`, `select-due.ts` |
| Component | PascalCase, một component chính mỗi file | `KanaCard` trong `kana-card.tsx` |
| Hook | `use-` + tên, hàm `useXxx` | `use-due-items.ts` |
| Repo | `<đối tượng>.repo.ts` | `items.repo.ts` |
| Store | `<tên>.store.ts` | `ui.store.ts` |
| Test | `<file>.test.ts(x)` cạnh file; e2e `<luồng>.spec.ts` | `leitner.test.ts`, `first-lesson.spec.ts` |
| Kiểu, interface | PascalCase, không tiền tố `I` | `ItemState`, `LessonProgress` |
| Hằng số | UPPER_SNAKE_CASE | `DEFAULT_SESSION_SIZE` |
| Hàm, biến | camelCase, động từ cho hàm | `computeStreak`, `selectDueItems` |
| Trường Firestore | camelCase | `dueAt`, `lastReviewAt` |
| Mã nội dung (code) | `loại.tên`, chữ thường, kebab trong tên | `hira.ka`, `lesson.hira-01`, `q.hira-01.03` |
| Khóa Remote Config | `nhóm.tên_snake` | `practice.min_learned_chars` |
| Biến môi trường | `NEXT_PUBLIC_FIREBASE_*` cho client | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| Nhánh Git | `feat/`, `fix/`, `chore/`, `docs/` + phạm vi ngắn | `feat/p2-lesson-flow` |
| Commit | Conventional Commits | `feat(lesson): add multi-step lesson player` |

## 3. Quy ước code

- **TypeScript strict.** Cấm `any` (dùng `unknown` rồi thu hẹp). Bật `noUncheckedIndexedAccess`.
- **Kiểm tra ở biên bằng Zod:** dữ liệu đọc từ Firestore, Remote Config, tệp nhập, nội dung JSON. Kiểu trong app suy ra từ schema (`z.infer`), không viết hai lần.
- **Server hay client:** mặc định server component cho trang công khai. Trang trong `(app)/` và `auth/` là client component, khai báo `'use client'` ở file vào của tính năng, không rải khắp nơi.
- **Không logic trong `app/`.** Page chỉ ghép component của `features/`.
- **Không truy cập Firestore ngoài `lib/repo/`.** Component và hook gọi hàm của repo.
- **Không hard-code giá trị cấu hình.** Mọi ngưỡng, thời gian, giới hạn lấy qua `useConfig('khóa')` hoặc `getConfig('khóa')`, giá trị mặc định chỉ nằm trong `lib/config/defaults.ts`. Lint chặn số "ma thuật" trong `lib/srs`, `lib/streak`.
- **Không chuỗi hiển thị trong JSX cho thông báo lỗi, toast, nhãn nút quan trọng.** Đưa vào `lib/copy/vi.ts`, gọi bằng khóa. Sau này thêm ngôn ngữ chỉ cần thêm tệp. Văn bản tĩnh dài của trang công khai có thể viết thẳng.
- **Xử lý lỗi:** hàm repo ném `AppError { code, retryable, cause }`. Lỗi của Firebase đi qua `mapFirebaseError` để thành `AppError` (ví dụ `auth/too-many-requests` thành `RATE_LIMITED`). Giao diện hiển thị theo `code`, dùng thông báo trung tính đã thống nhất, **không để lộ thông điệp thô của Firebase**. Ngoại lệ: mục thu gọn "Xem chi tiết lỗi" (`ErrorDetails`) hiện mã và thông điệp gốc đã che dữ liệu nhạy cảm (`lib/errors/error-report.ts`) để người dùng gửi cho nhà phát triển.
- **Thời gian:** luôn qua `lib/time/local-date.ts`. Ngày học là ngày theo múi giờ người học. Không dùng `new Date()` rải rác trong logic.
- **Ghi dữ liệu:** dùng `serverTimestamp()` cho `updatedAt`. Gom nhiều ghi bằng batch. Chỉ dùng transaction khi thật sự cần đọc rồi ghi.
- **Giao diện:** chỉ dùng Tailwind và token đã định nghĩa, không style inline, không màu ngoài bảng token. Biểu tượng chỉ vẽ qua `Icon` (Lucide, [iconography-system.md](./iconography-system.md)), không emoji hay ký tự làm biểu tượng. Chuyển động dùng token trong [motion-system.md](./motion-system.md). Mọi nút là `button`, liên kết là `a`.
- **Truy cập:** vùng chạm tối thiểu 44px, focus hiển thị rõ, đúng/sai luôn có biểu tượng và chữ, tôn trọng `prefers-reduced-motion`, hover chỉ trong `@media (hover: hover)`.
- **Hàm thuần cho thuật toán:** `lib/srs` và `lib/streak` nhận dữ liệu vào và trả dữ liệu ra, không phụ thuộc Firebase hay đồng hồ hệ thống (truyền `now` vào).

## 4. Quy ước dữ liệu Firestore

- Mọi đường dẫn tập trung trong `lib/firebase/paths.ts`. Cấm tự ghép chuỗi đường dẫn ở nơi khác.
- Mỗi collection có một converter dùng Zod (đọc và ghi). Dữ liệu sai hình dạng bị loại và ghi log, không làm app sập.
- ID tài liệu dùng mã ổn định (`hira.ka`, `lesson.hira-01`, ngày `2026-12-10`). Phiên học dùng ID tự sinh.
- Mọi tài liệu có `updatedAt`. Tài liệu `users/{uid}` có `schemaVersion` để chuyển đổi sau này.
- Không mảng tăng không giới hạn. Mảng chỉ dùng cho danh sách nhỏ và biết trước kích thước.
- Thêm truy vấn mới thì thêm index vào `firestore.indexes.json` trong cùng PR.
- Thêm trường mới là thay đổi tương thích (trường tùy chọn, có giá trị mặc định khi đọc). Đổi nghĩa hay xóa trường cần tăng `schemaVersion` và có hàm chuyển đổi.
- Sửa `firestore.rules` luôn đi kèm rules test trong cùng PR.
- `days/{ngày}` có thêm `points`; `items/{code}` giữ hộp Leitner và `dueAt`; `sessions/{id}` ghi mỗi lần ôn/luyện. Hồ sơ `users/{uid}.habit` (mục tiêu, ngày học, giờ nhắc, công tắc) đều tùy chọn, đọc qua `resolveHabit` với mặc định từ Remote Config.
- Cấp và danh hiệu **không lưu**: suy ra từ tổng `points` của các ngày (`lib/journey/levels.ts`), nên đổi đường cong thì cấp hiển thị đổi theo mà điểm không mất. Chỉ số của đường cong nằm ở Remote Config (`points.level_base`, `points.level_step`, `level.title_starts`).
- Cờ "đã xem" của Comeback và Recap lưu ở localStorage (`kotolumi.seen.*`), không ghi Firestore.
- Ghi Firestore không `await` trong UI (dùng `syncInBackground`); ghi tăng dần (`increment`) có thể cộng đôi nếu tải lại trước khi server xác nhận.

## 5. Quy ước Git và review

- **Trunk-based.** `main` luôn deploy được. Không commit thẳng lên `main`.
- Mỗi việc một nhánh, PR nhỏ (dưới 400 dòng thay đổi), **squash merge**.
- Tiêu đề PR theo Conventional Commits. Mô tả PR dùng mẫu: mục đích, ảnh chụp hoặc link preview, cách kiểm thử, checklist DoD.
- **Checklist DoD trong mẫu PR:** khớp thiết kế ở 3 điểm ngắt, có trạng thái đang tải/rỗng/lỗi/offline, dùng được bằng bàn phím, axe sạch, không giá trị hard-code, có test cho logic, rules test nếu đổi rules.
- CI bắt buộc xanh mới được merge. CODEOWNERS yêu cầu người review cho `firebase/` và `lib/repo/`.
- Không commit bí mật. Chỉ `.env.example` được vào repo. Cấu hình Firebase phía client không phải bí mật nhưng bảo vệ bằng Security Rules và App Check.

## 6. Quy ước test

| Loại | Ở đâu | Quy tắc |
|---|---|---|
| Unit (Vitest) | Cạnh file | Bắt buộc cho `lib/srs`, `lib/streak`, `lib/export`, `lib/errors`. Mục tiêu bao phủ từ 90% ở các thư mục này |
| Rules | `tests/rules/` | Mỗi collection: chủ sở hữu được đọc/ghi, người khác bị chặn, trường sai kiểu bị chặn |
| Component | Cạnh file | Chỉ cho thành phần có logic giao diện (câu hỏi, form) |
| E2E (Playwright) | `tests/e2e/` | Một file mỗi luồng người dùng. Có kiểm tra axe và kịch bản offline |

Đặt tên test theo hành vi: `should schedule next review in 1 day when answer is correct`. Dữ liệu mẫu dùng hàm tạo (factory), không sao chép JSON lớn vào test.

## 7. Mẫu code tham chiếu

Hàm repo (đúng hình dạng cần follow):

```ts
// lib/repo/items.repo.ts
export async function getDueItems(uid: string, now: Date, limit: number): Promise<ItemState[]> {
  const q = query(
    collection(db, paths.items(uid)),
    where('dueAt', '<=', Timestamp.fromDate(now)),
    orderBy('dueAt'),
    fbLimit(limit),
  );
  const snap = await getDocs(q).catch((e) => { throw mapFirebaseError(e); });
  return snap.docs.map((d) => itemStateSchema.parse(d.data()));
}
```

Đọc cấu hình (không hard-code):

```ts
// lib/config/keys.ts
export const CONFIG = {
  practiceMinLearnedChars: 'practice.min_learned_chars',
  reviewSessionSize: 'review.session_size',
} as const;

// lib/config/defaults.ts
export const DEFAULTS = {
  [CONFIG.practiceMinLearnedChars]: 5,
  [CONFIG.reviewSessionSize]: 20,
} as const;

// trong component
const minChars = useConfig(CONFIG.practiceMinLearnedChars);
```

Hàm thuần cho ôn tập (truyền `now` và khoảng cách vào, dễ test):

```ts
// lib/srs/leitner.ts
export function nextState(state: ItemState, correct: boolean, now: Date, intervalsDays: number[]): ItemState {
  const box = correct ? Math.min(state.box + 1, intervalsDays.length) : 1;
  const days = intervalsDays[box - 1];
  return { ...state, box, dueAt: addDays(now, days), lastReviewAt: now,
           reps: state.reps + 1, lapses: state.lapses + (correct ? 0 : 1) };
}
```

## 8. Lưu ý kỹ thuật khi triển khai

- **Build tĩnh và route động:** `output: 'export'` yêu cầu `generateStaticParams` cho `lesson/[code]` và `real-life/[group]`, đọc danh sách mã từ `content/`. Thêm bài học mới thì build lại.
- **Firestore chỉ chạy ở client:** import Firebase trong file client, tránh gọi lúc build. Khởi tạo một lần (singleton) trong `lib/firebase/app.ts`.
- **Persistence:** bật khi khởi tạo Firestore, xử lý trường hợp nhiều tab và trình duyệt không hỗ trợ (tự động rơi về bộ nhớ). Hiển thị trạng thái đồng bộ nếu có thay đổi chưa gửi.
- **Action URL của Firebase:** đặt trỏ về `/auth/action`. Trang đó đọc `mode` và `oobCode` rồi gọi đúng hàm (`verifyPasswordResetCode`, `confirmPasswordReset`, `applyActionCode`).
- **Tài khoản (Giai đoạn 4):** mọi thao tác đăng ký/đăng nhập/đăng xuất/xóa đi qua `stores/session-actions.ts`; gọi Firebase Auth chỉ ở `lib/firebase/auth.ts`. Sao lưu: `lib/export` (schema zod, `schemaVersion` = 1, checksum sha256, hợp nhất `mergeData`) và `lib/repo/backup.repo.ts`. Cấu hình mới: `auth.*` (độ dài mật khẩu, số lần thử, phút khóa, giới hạn quên mật khẩu, phút đăng nhập gần đây) và `backup.remind_*`.
- **Khách và đăng ký:** luôn kiểm tra `currentUser.isAnonymous` trước khi gọi `linkWithCredential`. Không tạo người dùng mới trùng.
- **Dev và prod:** chọn dự án Firebase bằng biến môi trường, không có đoạn code riêng cho từng môi trường. Emulator chỉ bật khi `NEXT_PUBLIC_USE_EMULATOR=true`.

## Nội dung lộ trình (`content/roadmap.json`)

- Roadmap là nguồn duy nhất cho thứ tự bài, Phase và Unit. Mỗi bài trong `content/lessons/` phải có đúng một mục trong roadmap, kèm `steps` (nhãn các bước, khớp tệp bài). Bài chưa có nội dung thì **không có** `steps` và hiện là "Sắp có" khi tới lượt.
- Build kiểm tra chéo roadmap và bài học (`lib/content/build.ts`); lỗi làm build thất bại.
- Trạng thái mở khóa, % tiến độ, "bài tiếp theo" đều tính thuần từ roadmap + tiến độ ở `lib/roadmap/roadmap-view.ts` (có test), không lưu trong Firestore.
- Remote Config thêm: `onboarding.goal_options_minutes`, `onboarding.goal_default_minutes`, `onboarding.estimated_weeks_n5`.

## Nội dung đời thường (`content/real-life/*.json`)

- Mỗi nhóm một tệp (`sign`, `menu`, `station`), tên tệp = `code`. Gồm `words` (mã `rl.*`, đọc, nghĩa, romaji) và `situations` (`sign.1`, `menu.2`, ...; kiểu `sign` | `menu` | `station`). Schema zod ở `lib/content/schema.ts` kiểm tra chéo: từ không tồn tại, đáp án nằm trong lựa chọn, từ không dùng, trùng mã.
- `reviewed: true` chỉ đặt sau khi người rành tiếng Nhật rà soát; build cảnh báo khi còn `false`.
- Từ đời thường được thêm vào chỉ mục chữ (nhóm "Đời thường") nên ôn tập như chữ cái. Hành trình và Luyện tập chỉ dùng kana.
- Logic thuần (mở khóa, tiến độ hub, tình huống kế tiếp) ở `lib/real-life/model.ts`; tiến độ ở `lib/repo/real-life.repo.ts`; UI ở `features/real-life`.
- Cờ: `feature.real_life` (tắt mặc định), `real_life.unlock_all`. Địa chỉ tình huống dùng `situationSlug` (`sign-1`).
