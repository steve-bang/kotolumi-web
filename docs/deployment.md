# Triển khai BoostJuku

BoostJuku là site tĩnh (`output: 'export'`) chạy trên Firebase Hosting, dùng Auth, Firestore và Remote Config. Không có máy chủ riêng.

Trang công khai (không đăng nhập ngầm, có thể lên Google): `/` (landing), `/terms/`, `/privacy/`. Mọi trang còn lại là ứng dụng học, `noindex`. Chi tiết SEO ở `docs/seo.md`.

## 1. Môi trường

| Môi trường | Project Firebase | Dùng cho | Cách deploy |
|---|---|---|---|
| Local | `demo-kotolumi` (emulator) | Phát triển, e2e | `npm run emulators`, `npm run dev` |
| Dev | `kotolumi-dev` | Kênh preview của từng PR | Tự động: `.github/workflows/deploy-preview.yml` |
| Prod | `kotolumi-prod` | Người dùng thật | Chạy tay: `.github/workflows/deploy-prod.yml` (`workflow_dispatch`, environment `production`) |

Tên project lấy từ `.firebaserc`.

## 2. Biến môi trường (lúc build)

Tất cả là `NEXT_PUBLIC_*`, được nhúng vào bản build. Đây là cấu hình web của Firebase và thông tin công khai của site, **không phải bí mật**; an toàn dựa vào Security Rules (và App Check khi đã cài).

| Biến | Bắt buộc | Ghi chú |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Có | Console → Project settings → Your apps (Web) |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Có | Thường `<project>.firebaseapp.com`, hoặc tên miền riêng nếu dùng. **Đăng nhập Google (popup) cần biến này**; thiếu thì nút Google báo lỗi. Tên miền web phải nằm trong Authorized domains (mục 4.3) |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Có | `kotolumi-dev` hoặc `kotolumi-prod` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Có | Như trên |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Không | Code đọc nhưng chưa dùng Storage |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Không | Chưa dùng push |
| `NEXT_PUBLIC_APPCHECK_SITE_KEY` | Không | Có trong `.env.example` nhưng **code chưa đọc**; App Check chưa cài |
| `NEXT_PUBLIC_SITE_URL` | **Có (prod)** | Tên miền chính thức, không có đường dẫn, ví dụ `https://boostjuku.com`. Dùng cho canonical, sitemap, `robots.txt` và ảnh chia sẻ. Thiếu thì các URL này trỏ về `http://localhost:3000` |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Chỉ prod | Workflow tự đặt: `true` ở `deploy-prod.yml`, `'false'` ở `deploy-preview.yml`. Mọi giá trị khác `true` sẽ chặn `robots.txt` và đặt `noindex`, để dev/preview không lên Google. Không cần tạo biến GitHub cho nó |
| `NEXT_PUBLIC_OPERATOR_NAME` | Nên có | Tên cá nhân hoặc đơn vị vận hành, in ở mục Liên hệ của hai trang pháp lý. Trống thì hiện "Đội ngũ BoostJuku" |
| `NEXT_PUBLIC_CONTACT_EMAIL` | **Có (prod)** | Email liên hệ in ở mục Liên hệ của hai trang pháp lý (người dùng cần nó để thực hiện quyền về dữ liệu). Trống thì trang ghi "đang được cập nhật", không nên ra mắt như vậy |
| `NEXT_PUBLIC_USE_EMULATOR` | **Không đặt** | Phải là `false` hoặc bỏ trống khi deploy |
| `NEXT_PUBLIC_CONFIG_OVERRIDES` | **Không đặt** | Chỉ có tác dụng khi `USE_EMULATOR=true`, dùng cho e2e |

Local: sao chép `.env.example` thành `.env.local` và điền giá trị của project dev. Để chạy với emulator, đặt `NEXT_PUBLIC_USE_EMULATOR=true`.

## 3. Cấu hình GitHub

- **Variables** (Settings → Secrets and variables → Actions → Variables), mỗi nhóm có bản `DEV_` và `PROD_`:
  - Firebase: `*_FIREBASE_API_KEY`, `*_FIREBASE_AUTH_DOMAIN`, `*_FIREBASE_PROJECT_ID`, `*_FIREBASE_APP_ID`.
  - Site và pháp lý: `*_SITE_URL`, `*_OPERATOR_NAME`, `*_CONTACT_EMAIL`. Nếu thiếu `PROD_SITE_URL` thì canonical và sitemap trỏ về `localhost`; nếu thiếu `PROD_CONTACT_EMAIL` thì hai trang pháp lý không có địa chỉ liên hệ.
- **Secrets:** `FIREBASE_SERVICE_ACCOUNT_DEV`, `FIREBASE_SERVICE_ACCOUNT_PROD` (JSON của service account có quyền Firebase Hosting Admin, và quyền deploy rules/Remote Config nếu sau này tự động hóa các bước ở mục 4).
- **Environment** `production` (nên bật required reviewers để có người duyệt trước khi deploy).
- Workflow `ci.yml` chạy lint, typecheck, unit test, rules test, build và e2e trên mỗi PR và mỗi lần push `main`; chạy xanh trước khi deploy prod.

## 4. Việc phải làm trên Firebase (workflow KHÔNG làm giúp)

Hai workflow deploy chỉ đẩy **Hosting**. Các mục sau phải làm tay cho mỗi project (dev và prod):

1. **Firestore Security Rules và indexes.** Không có rules thì Firestore từ chối mọi thao tác.
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes --project kotolumi-prod
   ```
2. **Remote Config.** Tạo template từ `firebase/remoteconfig.template.json`: dùng Console (Remote Config → Publish) hoặc thêm khối `"remoteconfig": { "template": "firebase/remoteconfig.template.json" }` vào `firebase.json` rồi chạy `firebase deploy --only remoteconfig --project kotolumi-prod`. Nếu không tải được cấu hình, app dùng giá trị mặc định trong `lib/config/defaults.ts`. Mọi ngưỡng và điểm đều đổi được ở đây mà không cần phát hành lại (client cache tối đa 1 giờ).
3. **Authentication.**
   - Bật nhà cung cấp **Anonymous** (bắt buộc: khách dùng nó), **Email/Password**, và **Google** nếu dùng đăng nhập Google.
   - **Authorized domains:** thêm tên miền thật (và tên miền của kênh preview nếu cần đăng nhập ở preview). Thiếu mục này thì đăng nhập Google từ tên miền đó thất bại, kể cả khi `AUTH_DOMAIN` đúng.
   - **Email templates → Action URL:** đặt `https://<tên-miền>/auth/action/` cho xác minh email và đặt lại mật khẩu. Nếu bỏ qua, liên kết trong email trỏ về trang mặc định của Firebase và màn "Liên kết" của app không được dùng.
   - Cân nhắc bật **Email Enumeration Protection**, và chỉnh nội dung mẫu email bằng tiếng Việt.
4. **Tên miền riêng** (nếu có): Hosting → Add custom domain; cập nhật `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` nếu dùng domain riêng cho Auth, và thêm vào Authorized domains.
5. **Google Search Console** (sau khi có tên miền): thêm site, gửi `https://<tên-miền>/sitemap.xml`, kiểm tra `/` bằng Rich Results Test (FAQ, Course). Đảm bảo chỉ một dạng tên miền (có hoặc không `www`) trả 200, dạng kia chuyển hướng 301.
6. **Dọn tài khoản khách bỏ không dùng:** cần một job định kỳ (xem `docs/firebase-architecture.md`), chưa làm.
7. **Cảnh báo ngân sách** (Giai đoạn 6): đặt budget alert trên Google Cloud để tránh chi phí bất ngờ.

## 5. Cờ tính năng (Remote Config)

| Cờ | Mặc định | Khi nào bật |
|---|---|---|
| `feature.backup` | `false` | Khi cần hiện màn Sao lưu/Khôi phục. **Trước khi bật:** sửa ô chọn tệp thiếu nhãn (L2-1 trong `review-findings.md`) |
| `feature.real_life` | `false` | Sau khi người biết tiếng Nhật rà soát nội dung "Nhật Bản đời thường" (toàn bộ đang `reviewed: false`) |
| `real_life.unlock_all` | `false` | Chỉ để thử; ở prod giữ `false` |

## 6. Quy trình deploy

**Preview (mỗi PR):** mở PR từ nhánh trong cùng repo → workflow `deploy-preview.yml` build với biến `DEV_*` và đăng URL preview vào PR.

**Prod:**
1. `main` xanh ở CI.
2. Rules, indexes, Remote Config của prod đã khớp bản mới nhất (mục 4.1, 4.2).
3. GitHub → Actions → **Deploy production** → Run workflow (nhánh `main`). Workflow chạy `npm ci`, `npm run build` (bước `prebuild` tự sinh nội dung bài học vào `public/content/v{hash}/`), rồi deploy lên kênh `live`.
4. Kiểm tra sau deploy (mục 7).

**Khôi phục:** Firebase Console → Hosting → Release history → Rollback về bản trước. Rules và Remote Config có lịch sử phiên bản riêng.

## 7. Danh sách kiểm tra trước và sau khi ra mắt

- [ ] Rules và indexes đã deploy lên prod; chạy `npm run test:rules` xanh với bản đang deploy.
- [ ] Remote Config prod đã publish, các cờ ở trạng thái mong muốn (mục 5).
- [ ] Anonymous, Email/Password (và Google) đã bật; Authorized domains và Action URL đã đặt.
- [ ] Bản build prod **không** đặt `NEXT_PUBLIC_USE_EMULATOR` hay `NEXT_PUBLIC_CONFIG_OVERRIDES`.
- [ ] Biến GitHub `PROD_SITE_URL`, `PROD_CONTACT_EMAIL`, `PROD_OPERATOR_NAME` đã đặt.
- [ ] Mở site prod ở cửa sổ ẩn danh: landing hiện đúng, vào được onboarding, học xong một bài, tiến độ lưu (kiểm tra trong Firestore Console có `users/{uid}`). Chỉ mở landing thì **không** được tạo `users/{uid}` nào.
- [ ] Sau khi đăng xuất, mở `/`: hiện "Bắt đầu học", không hiện "Vào học tiếp".
- [ ] Đăng nhập Google bằng một tài khoản Google đã dùng trước đó (từ thiết bị hoặc cửa sổ khác): chỉ mở một popup và vào được trang chủ. Thử cả trên điện thoại.
- [ ] Đăng ký tài khoản, nhận email xác minh, bấm liên kết, thấy màn "Email đã được xác minh".
- [ ] Đặt lại mật khẩu bằng email thật.
- [ ] Cảnh báo ngân sách đã đặt.
- [ ] `/terms/` và `/privacy/` mở được, có email liên hệ; nhờ luật sư rà soát nội dung trong `lib/copy/legal.ts` trước khi ra công khai. Hai liên kết ở form đăng ký mở đúng trang.
- [ ] SEO: `/robots.txt` cho phép `/`, `/terms/`, `/privacy/` và trỏ tới sitemap; `/sitemap.xml` có 3 URL với đúng tên miền; xem nguồn trang `/` thấy `index, follow` và canonical đúng; một trang trong app (ví dụ `/login/`) có `noindex`. Trên dev/preview thì `robots.txt` phải là `Disallow: /`.
- [ ] Ảnh chia sẻ: dán link `/` vào Zalo hoặc Facebook, thấy ảnh `og.png` và tiêu đề.

## 8. Giới hạn đã biết

- Chưa có service worker: mở trang mới bằng địa chỉ khi offline sẽ lỗi (Giai đoạn 7); chuyển trang trong app khi đã mở thì vẫn chạy.
- Địa chỉ bài học không có trong `content/` sẽ trả 404 (xuất tĩnh không tạo sẵn trang động).
- Đăng nhập Google có e2e với popup giả của Auth emulator (một popup cho tài khoản đã tồn tại), nhưng chưa thử với Google thật và trên Safari hoặc điện thoại thật; cần thử tay sau deploy.
- Phiên khách không hoạt động chưa được dọn tự động, trong khi trang Quyền riêng tư nói có thể xóa (mục 4.6). Làm job dọn dẹp hoặc sửa câu đó trước khi ra công khai.
- Bản xem trước lộ trình trên landing tải ở client nên không nằm trong HTML ban đầu; phần còn lại của landing thì có.
