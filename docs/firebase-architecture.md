# BoostJuku – Kiến trúc Firebase (Auth, Firestore, Storage)

Bản chính thức nằm trong Docs của Claude. Đây là bản sao Markdown để lưu cùng mã nguồn. Thay thế bản PostgreSQL đề xuất trước đó.

## 1. Quyết định chính

| Chủ đề | Quyết định | Lý do |
|---|---|---|
| Khách (guest) | Anonymous Auth. Khi đăng ký thì `linkWithCredential` (email/mật khẩu hoặc Google) | Giữ nguyên `uid`, không cần gộp hay di chuyển tiến độ |
| Offline | Bật Firestore persistence (IndexedDB) | SDK tự cache và đồng bộ khi có mạng |
| Nội dung học | JSON có phiên bản, build từ repo, đặt trên Hosting/CDN | Nội dung giống nhau cho mọi người, không tốn lượt đọc Firestore |
| Cấu hình | Remote Config cho giá trị client, `config/server` cho giá trị chỉ máy chủ | Không hard-code, đổi không cần phát hành lại |
| Việc nền | Cloud Functions (gói Blaze): nhắc học, xóa tài khoản, dọn dẹp | Firestore không tự chạy logic định kỳ |
| Chống lạm dụng | App Check + bật bảo vệ liệt kê email | Chặn dùng API ngoài ứng dụng, chặn dò email |
| Vùng dữ liệu | Firestore `asia-southeast1` (Singapore) | Gần Việt Nam. Không đổi được sau khi tạo |

## 2. Firebase Auth

Nhà cung cấp: Anonymous, Email/Password, Google.

| Màn thiết kế | Cách làm |
|---|---|
| Học với tư cách khách | `signInAnonymously()` ở lần mở đầu tiên |
| Đăng ký email | `linkWithCredential(EmailAuthProvider)` rồi `sendEmailVerification()` |
| Đăng nhập Google | `linkWithPopup` nếu đang là khách. Nếu Google đã gắn tài khoản khác: lỗi `credential-already-in-use`, cần luồng gộp |
| Quên mật khẩu | `sendPasswordResetEmail()`, trang riêng dùng `verifyPasswordResetCode` rồi `confirmPasswordReset` |
| Xác minh email | Trang riêng gọi `applyActionCode(oobCode)` |
| Liên kết hết hạn | `auth/expired-action-code`, `auth/invalid-action-code` |
| Gửi quá nhiều lần | `auth/too-many-requests` |
| Sai mật khẩu | `auth/invalid-credential` (đã gộp sai email và sai mật khẩu) |
| Phiên hết hạn | Token tự làm mới. Chỉ hết khi bị thu hồi hoặc đổi mật khẩu: `auth/user-token-expired` |
| Đổi mật khẩu, xóa tài khoản | Cần đăng nhập lại gần đây (`auth/requires-recent-login`), cần thêm màn xác nhận lại mật khẩu |

Cần làm:
- Bật Email Enumeration Protection.
- Tùy chỉnh mẫu email, đặt action URL trỏ về trang của BoostJuku.
- Chính sách mật khẩu cấu hình trong Auth.
- Tài khoản khách bỏ không dùng sẽ tích tụ: bật dọn tự động (Identity Platform) hoặc tự dọn bằng Functions.
- Quyền quản trị dùng custom claims (`admin: true`) đặt bằng Admin SDK.

## 3. Mô hình Firestore

Mọi dữ liệu người học nằm dưới `users/{uid}`.

| Đường dẫn | Trường chính | Ghi chú |
|---|---|---|
| `users/{uid}` | displayName, locale, timezone, level, dailyGoalMinutes, displayPrefs, reminder{enabled, localTime, weekdays, channel}, createdAt, deletionRequestedAt | Hồ sơ và cài đặt gộp một tài liệu. Email lấy từ Auth |
| `users/{uid}/progress/{lessonCode}` | status, stepIndex, completedAt, updatedAt | Một tài liệu mỗi bài |
| `users/{uid}/items/{itemCode}` | type, algo, algoVersion, state, dueAt, reps, lapses, lastReviewAt | Trạng thái ôn tập mỗi chữ hoặc từ. Truy vấn: `dueAt <= now orderBy dueAt limit N` |
| `users/{uid}/sessions/{id}` | startedAt, localDate, kind, answers[{q, ok, ms}], summary | Một tài liệu mỗi phiên học, không ghi từng câu trả lời riêng |
| `users/{uid}/days/{yyyy-MM-dd}` | minutes, lessonsDone, reviewsDone, xp | Nguồn để tính chuỗi ngày |
| `users/{uid}/stats/streak` | current, longest, lastActiveDate | Cache, tính lại được từ `days` |
| `users/{uid}/realLife/{itemCode}` | status, lastSeenAt | |
| `users/{uid}/recaps/{weekStart}` | snapshot | Ảnh chụp tuần |
| `users/{uid}/backups/{id}` | createdAt, schemaVersion, size, checksum, storagePath | Siêu dữ liệu, nội dung ở Storage |
| `users/{uid}/devices/{id}` | fcmToken, platform, lastSeenAt | Thông báo đẩy |
| `config/server` | giá trị chỉ máy chủ dùng | Client không đọc |

Quy ước: ID tài liệu dùng mã ổn định (`hira.ka`, `lesson.hira-01`), mọi tài liệu có `updatedAt` (server timestamp), tên trường camelCase.

## 4. Nội dung học

- Nguồn: JSON trong repo (`content/`), mỗi tệp có `schemaVersion`.
- Build tạo `content/v{n}/*.json` và `content/manifest.json` (phiên bản hiện tại, hash từng tệp), đặt lên Hosting.
- Service worker cache theo phiên bản. Client hỏi manifest, có phiên bản mới thì tải phần thay đổi.
- Chuyển sang Firestore chỉ khi có người cần sửa nội dung mà không biết code.
- Âm thanh, ảnh: Cloud Storage `public/audio/...`, `public/assets/...`, Cache-Control dài, tên tệp có hash.

## 5. Cloud Storage

| Đường dẫn | Quyền | Ghi chú |
|---|---|---|
| `public/**` | Ai cũng đọc, không ai ghi (chỉ qua build) | Âm thanh, hình |
| `users/{uid}/backups/{id}.json` | Chỉ chủ sở hữu | Giới hạn 5 MB, chỉ JSON |

Sao lưu gồm `schemaVersion`, tiến độ, trạng thái ôn tập, ngày học. Khôi phục kiểm tra `schemaVersion` và checksum trước khi ghi.

## 6. Chi phí và hiệu năng

- Không ghi từng câu trả lời thành tài liệu riêng, gom vào `sessions/{id}`.
- Mỗi câu trả lời chỉ cập nhật `items/{itemCode}`.
- Truy vấn "hôm nay ôn gì" dùng `limit` và `dueAt`.
- Chuỗi ngày đọc 30 tài liệu `days` gần nhất hoặc một tài liệu `stats/streak`.
- Giới hạn Firestore: tài liệu tối đa 1 MiB, ghi liên tục vào một tài liệu khoảng 1 lần/giây, không để mảng tăng không giới hạn.
- Đặt cảnh báo ngân sách (budget alert) từ đầu và kiểm thử số lượt đọc ghi mỗi phiên trước khi ra mắt.

## 7. Cloud Functions

| Hàm | Kích hoạt | Việc làm |
|---|---|---|
| `sendReminders` | Lịch (15 phút) | Tìm người đến giờ nhắc theo `timezone`, gửi FCM, bỏ qua người đã học hôm nay |
| `requestDeletion` / `purgeAccounts` | Callable + lịch ngày | Ghi `deletionRequestedAt`, quá hạn chờ thì xóa Firestore, Storage, rồi `deleteUser` |
| `mergeAccounts` | Callable | Gộp khi khách đăng nhập vào tài khoản Google đã có. Tiến độ lấy bản xa hơn, ôn tập lấy `lastReviewAt` mới hơn, ngày học cộng dồn. Chỉ chạy khi người dùng đồng ý |
| `onUserCreate` | Auth trigger | Tạo hồ sơ mặc định |
| `rebuildStreak` | Callable | Tính lại `stats/streak` từ `days` |
| `weeklyRecap` | Lịch tuần | Tạo `recaps/{weekStart}` |
| `cleanupAnonymous` | Lịch | Xóa tài khoản khách không hoạt động quá hạn |

## 8. Security Rules (khung)

Firestore:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function signedIn() { return request.auth != null; }
    function isOwner(uid) { return signedIn() && request.auth.uid == uid; }

    match /users/{uid} {
      allow read: if isOwner(uid);
      allow create, update: if isOwner(uid)
        && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['createdAt']);
      allow delete: if false; // chỉ Functions xóa

      match /{sub=**} {
        allow read, write: if isOwner(uid);
      }
    }
    match /config/{doc} { allow read, write: if false; }
  }
}
```

Storage:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /public/{allPaths=**} { allow read: if true; allow write: if false; }
    match /users/{uid}/backups/{file} {
      allow read: if request.auth != null && request.auth.uid == uid;
      allow write: if request.auth != null && request.auth.uid == uid
        && request.resource.size < 5 * 1024 * 1024
        && request.resource.contentType == 'application/json';
    }
  }
}
```

Bổ sung khi làm thật: kiểm tra kiểu và phạm vi từng trường, chặn client xóa `deletionRequestedAt` sau khi quá hạn, quyền admin qua custom claims.

## 9. Đánh đổi

- Khóa nhà cung cấp: giữ logic nghiệp vụ trong một lớp dịch vụ riêng, không rải truy vấn Firestore khắp giao diện.
- Không có truy vấn tổng hợp tiện lợi: báo cáo tổng thể đẩy sang BigQuery (extension Stream Firestore to BigQuery) hoặc Google Analytics.
- Chi phí khó đoán hơn SQL.
- Gói Blaze bắt buộc nếu dùng Cloud Functions.
- Tạo ít nhất hai dự án (`kotolumi-dev`, `kotolumi-prod`), dùng Emulator Suite để thử rules và functions.

## 10. Việc cần làm tiếp

- Thiết kế màn Xác nhận lại mật khẩu và màn Gộp tài khoản.
- Chốt thuật toán ôn tập: hộp Leitner đơn giản hay FSRS.
- Chốt kênh nhắc học: FCM web, email hay chỉ lịch .ics.
- Dựng khung dự án: Firebase dev, Emulator, rules, manifest nội dung.
