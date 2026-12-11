# Kết quả review lớp 1: hành trình người dùng

Ngày: 2026-12-11. Theo `docs/review-criteria.md`. Cách làm: lập bản đồ lối vào/lối ra từ code, rồi chạy thật bằng Playwright (Pixel 7) các kịch bản dưới đây trên bản build hiện tại, chụp và ghi lại từng bước.

**Đã chạy:** người mới (welcome → onboarding → bài đầu → Home → Ôn tập → Luyện tập → Hành trình → Lộ trình → Cài đặt), đăng ký → xác minh → đăng xuất → đăng nhập máy khác, mở thẳng các địa chỉ (`/merge`, `/verify`, `/auth/action`, `/recap`, `/comeback`, bài khóa, bài không có), vào lại onboarding khi đã xong, offline giữa bài, tải lại ngay sau khi xong bài.

**Chưa chạy (để lớp 2):** hợp nhất tiến độ khi đăng nhập với khách đã có tiến độ, đăng nhập Google, phiên hết hạn, quên mật khẩu đầy đủ, xóa tài khoản đến cùng, Recap/Comeback với dữ liệu thật, bản desktop, khi lộ trình có nhiều bài (hiện chỉ 1 bài có nội dung nên các trạng thái "bài kế tiếp", "bài khóa" chưa thử được), sao lưu và đời thường (đang ẩn bằng cờ).

## Tóm tắt

| Mức | Số lượng |
|---|---|
| Chặn | 1 |
| Khó hiểu | 7 |
| Nhỏ | 5 |

## Chặn

### C1. Mất điểm, chuỗi và hàng ôn tập nếu tải lại hoặc đóng tab ngay sau khi xong bài
**Trạng thái: đã sửa phần hàng ôn tập (2026-12-11).** Ý định "đưa chữ vào hàng ôn" được lưu vào localStorage ngay lúc bấm hoàn thành (`lib/repo/items-outbox.ts`), ghi nền như cũ, và được phát lại khi app khởi động nếu trang bị đóng giữa chừng (áp dụng cả cho tình huống đời thường). Có unit test và e2e "tải lại ngay sau bài". **Còn lại:** điểm/chuỗi (`days`) và tiến độ bài vẫn dựa vào hàng đợi ghi của Firestore; nếu trang bị đóng trong vài mili giây đầu thì lệnh ghi có thể chưa kịp lưu. Khung rủi ro rất hẹp so với trước (vài giây), chưa xử lý vì phát lại lệnh `increment` có nguy cơ cộng đôi.

- **Tái hiện:** xong bài `lesson.hira-k`, màn "Hoàn thành bài học!" hiện ra, tải lại trang ngay. Chờ 6 giây rồi đọc Firestore: `progress` có bài, nhưng `items` = 0, `days` trống, `sessions` = 0.
- **Hậu quả:** bài được đánh dấu xong nhưng 5 chữ không vào hàng ôn tập, điểm và chuỗi ngày không được tính. Người dùng không hề biết. Trên mobile, chuyển app hoặc khóa máy ngay sau bài là đủ gây ra.
- **Nguyên nhân khả dĩ:** `ensureItems` đọc danh sách mục (`await listItems`) rồi mới ghi, nên khi trang bị hủy giữa chừng thì lệnh ghi chưa từng được xếp hàng. Ghi `days` và `sessions` cần kiểm tra cùng cách.
- **Đề xuất:** ghi không cần đọc trước (ghi từng mục với `setDoc` bảo toàn trạng thái đã có bằng quy tắc hoặc `merge`), xếp mọi lệnh ghi đồng bộ ngay lúc bấm "Hoàn thành", rồi thêm e2e "tải lại ngay sau bài vẫn đủ items, ngày, phiên".

## Khó hiểu

### K1. Màn chào không có lối "Đã có tài khoản? Đăng nhập"
**Trạng thái: đã sửa (2026-12-11).** Canvas có thiết kế sẵn liên kết này (mobile dưới hai nút, desktop góc phải header) nhưng Giai đoạn 2 đã bỏ sót mà không ghi lại; giờ đã thêm đúng theo canvas và có e2e đăng nhập từ màn chào trên máy mới.
Người đã đăng ký dùng máy mới chỉ thấy "Bắt đầu học" và "Mình đã biết một ít tiếng Nhật". Muốn đăng nhập phải đi hết onboarding thành khách, tạo tài khoản và bấm "Đăng nhập" ở màn đăng ký.
**Đề xuất:** thêm liên kết "Đăng nhập" ở welcome. Cần kiểm tra canvas có thiết kế chỗ này không.

### K2. Home tự mâu thuẫn khi đã hết bài
**Trạng thái: đã sửa (2026-12-11).** Khi không còn bài, lời nhắc ở Home đổi thành "Luyện tập hoặc ôn lại chữ đã học nhé"; thẻ "đã học hết" có nút chính "Luyện tập" và nút phụ "Xem lộ trình". Các trạng thái này chưa có trong canvas (lệch có chủ ý).
Cùng một màn: "Hôm nay bạn chưa học. Mục tiêu 20 phút, bắt đầu một bài ngắn nhé" và bên dưới "Bạn đã học hết nội dung hiện có. Bài mới đang được biên soạn". Nhắc học một bài không tồn tại.
**Đề xuất:** khi không còn bài, đổi lời nhắc sang việc có thể làm (luyện tập, ôn tập, đời thường).

### K3. Sau bài đầu tiên hành trình cụt
**Trạng thái: đã sửa phần giao diện (2026-12-11).** Màn hoàn thành có câu "Đã thêm N chữ vào hàng ôn tập. Mình sẽ nhắc bạn ôn lại sau 1 ngày…" (canvas có sẵn, Phase 1 bỏ sót; thời gian lấy từ Remote Config `review.first_interval_hours`). Khi không còn bài kế tiếp, nút chính là "Luyện tập ngay", nút phụ "Về lộ trình" (nút này chưa có trong canvas, lệch có chủ ý). Còn lại: thêm bài là việc nội dung. Home hết bài đã có Luyện tập từ K2.
- Màn hoàn thành chỉ có một nút "Về lộ trình". Không nhắc 5 chữ vừa học đã vào hàng ôn tập và khi nào được ôn.
- Lộ trình sau đó chỉ có bài kế tiếp "Sắp có" và các bài khóa. Home chỉ có "Xem lộ trình". Luyện tập, Ôn tập chỉ nằm ở thanh điều hướng, không có lối dẫn từ màn hoàn thành.
- Với nội dung hiện tại, người học mất khoảng 7 phút rồi không còn việc rõ ràng để làm.
**Đề xuất:** màn hoàn thành thêm câu "5 chữ đã vào hàng ôn tập, sẽ nhắc sau khoảng 24 giờ" và nút "Luyện tập ngay"; khi hết bài, Home gợi ý Luyện tập và Nhật Bản đời thường. Về nội dung: cần thêm bài (đây là vấn đề dữ liệu, không phải UI).

### K4. Ôn tập chưa tới hạn lại nói "Hôm nay bạn đã ôn xong"
**Trạng thái: đã sửa (2026-12-11).** Mở Ôn tập khi chưa có mục đến hạn hiện "Chưa có mục nào đến hạn" (biểu tượng đồng hồ); "Hôm nay bạn đã ôn xong" chỉ hiện sau khi vừa xong một phiên. Nút "Học bài tiếp theo" ẩn khi không còn bài. Trạng thái mới chưa có trong canvas (lệch có chủ ý).
Người vừa học bài, chưa ôn lần nào, mở Ôn tập thấy "đã ôn xong". Sai sự thật.
**Đề xuất:** tách hai trạng thái: "Chưa có gì đến hạn, lượt ôn đầu sau khoảng 24 giờ" và "Hôm nay bạn đã ôn xong".

### K5. Onboarding vẫn mở được sau khi xong, và chạy lại sẽ ghi đè
**Trạng thái: đã sửa (2026-12-11).** Mọi địa chỉ onboarding chuyển người đã xong sang Home (`useLeaveIfOnboarded`); màn "Sẵn sàng" dùng `router.replace` nên Back từ bài đầu không quay lại. Có 2 e2e.
- Bấm Back từ bài đầu tiên quay về màn "Bạn đã sẵn sàng!" với nút "Bắt đầu bài đầu tiên". Mở thẳng `/onboarding/` và `/onboarding/goal/` cũng vào được.
- Bấm hoàn tất lần nữa sẽ gọi lại `completeOnboarding`: ghi đè `onboardedAt`, cấp độ, mục tiêu mỗi ngày và hiển thị bằng giá trị mặc định, xóa những gì người dùng chỉnh ở Cài đặt.
**Đề xuất:** chuyển hướng người đã onboarding sang Home, và dùng `router.replace` khi rời màn "Sẵn sàng" để Back không quay lại.

### K6. Hành trình mời "Tạo tài khoản" cả khi đã có tài khoản
**Trạng thái: đã sửa (2026-12-11).** Thẻ chỉ hiện cho khách; có e2e. Canvas chỉ thiết kế bản cho khách, nên với người đã có tài khoản hiện chưa có thẻ thay thế (lệch có chủ ý, cần bạn xác nhận nếu muốn một thẻ "Tiến độ đã được lưu").
Thẻ "Giữ tiến độ" với nút "Tạo tài khoản" vẫn hiện ở Hành trình sau khi đăng ký. Thẻ này chỉ dành cho khách.
**Đề xuất:** chỉ hiện cho người chưa liên kết tài khoản.

### K7. Trên mobile không có lối vào Tài khoản và Cài đặt từ thanh dưới
**Trạng thái: hoãn (2026-12-11).** Chủ sản phẩm quyết định tạm để nguyên, ghi lại để xử lý sau. Cần quyết định thiết kế trước khi làm.
Thanh dưới chỉ có 5 mục (Trang chủ, Học, Luyện tập, Ôn tập, Hành trình). Đăng xuất phải đi Hành trình → "Mở cài đặt" → "Tài khoản và dữ liệu" → Tài khoản → Đăng xuất. Desktop có thẻ tài khoản ở sidebar.
**Đề xuất:** thêm biểu tượng hồ sơ/cài đặt ở đầu Home hoặc Hành trình; cần quyết định thiết kế.

## Nhỏ

- **N1.** *Đã sửa (2026-12-11): màn "Liên kết không hợp lệ" riêng.* `/auth/action/` thiếu tham số báo "Liên kết đã hết hạn… 60 phút". Liên kết hỏng không phải hết hạn; nên có thông điệp riêng.
- **N2.** *Đã sửa: nút đổi thành "Về trang chủ" (lệch canvas có chủ ý).* Màn "Xác minh email" có nút "Bắt đầu học" dẫn về Home, nhãn không khớp đích (đặc biệt khi hết bài). Đổi thành "Về trang chủ" hoặc "Tiếp tục".
- **N3.** *Hoãn: hiện chỉ có 1 bài, không có bài khóa để thử; địa chỉ bài lạ không được tạo sẵn khi xuất tĩnh nên hosting trả 404. Làm cùng lúc thêm bài.* Bài không có hoặc bài khóa mở bằng địa chỉ đều ra trang chung "Không tìm thấy trang" (liên kết về `/`). Khi lộ trình có nhiều bài, bài khóa cần màn riêng nói rõ "Xong bài trước để mở".
- **N4.** *Đã sửa: "Quay lại" dùng lịch sử trình duyệt, chỉ về Home khi đây là trang đầu.* "Quay lại" ở Cài đặt luôn về Home dù người dùng đến từ Hành trình.
- **N5.** *Đã sửa phần báo trạng thái: dải "Không có kết nối…" hiện ở mọi trang trong app khi offline. Service worker vẫn để Giai đoạn 7.* Offline: chuyển trang trong app vẫn chạy, nhưng mở trang mới bằng địa chỉ báo lỗi trình duyệt (chưa có service worker, đã biết ở Giai đoạn 7). Trạng thái đồng bộ chỉ hiện ở trang Tài khoản; người học offline không được báo ở chỗ khác.
- **L2-7 (Khó hiểu). Đã sửa (2026-12-11).** Ngày học, điểm và phút tối thiểu (1 phút) được ghi từ thẻ/câu đầu tiên, điểm cộng dồn theo từng thẻ/câu; phút còn lại cộng khi kết thúc. Thoát giữa phiên (Ôn tập và Luyện tập) giữ chuỗi ngày và điểm; phút thực tế của phần dở dang không được tính (chỉ 1 phút). Gốc vấn đề: Thoát giữa phiên Ôn tập ("Thoát phiên ôn", là liên kết, không hỏi lại) luôn về Home. Điểm, phút học và ngày học của phiên chỉ được ghi ở thẻ cuối (`recordReviewDay` trong `review-session.tsx`), nên người học ôn 4/5 thẻ rồi thoát vẫn thấy Home "Hôm nay bạn chưa học, 0 / 20 phút" và không được tính chuỗi ngày, dù từng thẻ đã được lưu. Cần ghi ngày học theo từng thẻ, hoặc ghi khi thoát. Luyện tập có thể có cùng vấn đề (chưa kiểm tra).
- **L2-8 (Nhỏ). Đã sửa (2026-12-11): màn "đã ôn xong" có ô "Nhớ ngay lần đầu" (vd 2 / 3 thẻ), ô điểm và liên kết "Về trang chủ". Hai ô số liệu và liên kết này chưa có trong canvas `ReviewDoneMobile` (canvas chỉ có biểu tượng, câu và hai nút), lệch có chủ ý để đồng đều với màn kết quả Luyện tập.** Màn "Hôm nay bạn đã ôn xong" cuối phiên chỉ có một nút "Luyện thêm", không có số thẻ đã nhớ, điểm hay đường về Home ngoài thanh điều hướng. Màn kết quả Luyện tập thì đầy đủ (điểm, phút, chữ cần ôn, ba nút), nên hai màn không đồng đều.

## Đã tốt (ghi nhận)

- Onboarding: Quay lại / Bỏ qua / Tiếp tục nhất quán ở mọi bước; "Bỏ qua" dẫn thẳng tới Sẵn sàng.
- Bỏ giữa bài rồi quay lại: bài tiếp tục đúng bước câu hỏi.
- Địa chỉ không hợp lệ (`/merge`, `/verify`, `/recap`, `/comeback`) xử lý hợp lý, không hỏng; `/verify` cho khách chuyển sang đăng ký.
- Đăng xuất về trang đăng nhập có lối "Tiếp tục với tư cách khách".
- Offline giữa bài: học và hoàn thành bài vẫn chạy.
- Không có lỗi JS hay yêu cầu 404 bất ngờ trong các hành trình chính.

## Đề xuất thứ tự sửa

1. **C1** (mất dữ liệu) trước, kèm e2e.
2. **K5, K1, K6** (cùng loại: luồng vào/ra sai ngữ cảnh), rẻ và rõ.
3. **K2, K3, K4** (lời nhắc và lối dẫn sau bài học); K3 cần bạn chốt thêm nội dung.
4. **K7** cần quyết định thiết kế.
5. Nhỏ gom vào một lượt.

---

# Lớp 2: từng page và từng trạng thái (dừng giữa chừng, 2026-12-11)

**Phạm vi đã chạy:** 11 trang (Home, Lộ trình, Luyện tập, Ôn tập, Hành trình, Cài đặt, Sao lưu, Nhật Bản đời thường, Tổng kết tuần, Quay lại, Bài học) với hai người học (mới; đã học 1 bài, 3 mục ôn đến hạn) ở ba khung nhìn (360px, 320px với chữ 200%, 1280px): axe WCAG A/AA, tràn ngang, mục tiêu chạm nhỏ, lỗi console, ảnh chụp. Thêm: duyệt bàn phím trên Home, chuyển trang khi offline, bước đầu của phiên Ôn tập.
**Lượt 2 (2026-12-11, chiều):** thêm cuối phiên Ôn tập (toàn Tốt; có Lại), thoát giữa phiên Ôn tập, Luyện tập từ trang chủ đến kết quả (trả lời sai), Bài học bước 1 và thoát giữa bài.
**Chưa làm:** trạng thái lỗi tải và đang tải thật (chỉ thử offline), nhiều tab, đối chiếu canvas từng trang, các bước sau của Bài học (bước 2 và màn hoàn thành đã có e2e), các trang đăng nhập và tài khoản ở lớp 2, màn hình desktop xem bằng mắt.

## Phát hiện

- **L2-1 (Khó hiểu, truy cập). Đã sửa (2026-12-11): ô chọn tệp có nhãn "Chọn tệp sao lưu để khôi phục", thêm test axe cho trang.** Trang Sao lưu: ô chọn tệp ẩn (`data-testid="backup-file"`) không có nhãn, axe báo `label` (WCAG A). Tính năng đang ẩn sau cờ `feature.backup` nên chưa ảnh hưởng người dùng; cần sửa trước khi bật cờ.
- **L2-2 (Khó hiểu, nội dung). Đã sửa: "Tuần qua chưa có buổi học nào".** Tổng kết tuần khi chưa học buổi nào ghi "Tuần này chưa có buổi học nào", trong khi trang tổng kết tuần vừa qua. Nên là "Tuần qua chưa có buổi học nào".
- **L2-3 (Nhỏ, truy cập). Đã sửa: thanh điều hướng dưới bỏ `min-w-11` (rem), Home cho phép xuống dòng ở đầu trang và thẻ "Nhật Bản đời thường", tên Phase xuống dòng được. Test mới `reflow.spec.ts` kiểm tra 6 trang ở 320px với chữ gốc 200%. Cỡ chữ cố định theo px (11–15px) vẫn không phóng theo cài đặt trình duyệt, chưa xử lý.** Ở 320px và chữ 200%, thanh điều hướng dưới tràn ngang (mục "Ôn tập" ra ngoài màn hình) trên mọi trang có thanh này. Home (chip chuỗi, nút "Khám phá") và đầu trang Ôn tập cũng tràn.
- **L2-4 (Nhỏ). Đã sửa: tên bài dùng `text-balance`, dãy chữ chia đều các dòng.** Lộ trình ở 360px: dãy "か・き・く・け・こ" xuống dòng và để chữ "こ" đứng một mình.
- **L2-5 (Nhỏ). Đã sửa: khi không còn bài kế tiếp nút ghi "Xem lộ trình".** Luyện tập khi chưa đủ chữ có nút "Học tiếp bài hiện tại"; khi không còn bài kế tiếp nút dẫn về Lộ trình, nhãn không khớp đích.
- **L2-6 (Nhỏ). Đã sửa một phần: phiên Ôn tập trên điện thoại có h1 ẩn "Phiên ôn tập". Phiên Luyện tập vốn đã có h1 (câu hỏi), phát hiện ban đầu về Luyện tập không chính xác.** Màn phiên Ôn tập và Luyện tập không có tiêu đề h1 (không vi phạm WCAG A/AA).

## Đã tốt (ghi nhận)

- axe sạch (WCAG A/AA) ở mọi trang kể trên, cả ba khung nhìn, trừ L2-1.
- Không có lỗi console, không có chuyển hướng bất ngờ; `/account/` của khách chuyển sang Sao lưu theo thiết kế.
- Khi offline, chuyển giữa Home, Lộ trình, Luyện tập, Ôn tập, Hành trình vẫn hiện nội dung và có dải "Không có kết nối".
- Bàn phím: vòng focus nhìn thấy ở mọi điểm dừng trên Home.
- Phiên Ôn tập: hiện thẻ, "Hiện đáp án", bốn mức đánh giá kèm khoảng cách ôn tiếp theo (Lại/Khó/Tốt/Dễ).
- Luyện tập: hub, chọn kiểu và số câu, câu hỏi, phản hồi đúng/sai, kết quả (2/5, 40%, +6 điểm, "Cần ôn lại" tự vào hàng ôn tập) hoạt động và khớp lời hứa "Chữ sai sẽ tự vào hàng ôn tập".
- Bài học: thoát giữa bài hỏi lại ("Các bước đã xong được lưu"); mở lại quay về đầu bước đang dở, đúng với câu đó.
- Thoát giữa phiên Ôn tập vẫn lưu thẻ đã chấm: mở lại còn 4 thẻ.

---

## Lớp 2, lượt 3 (2026-12-11): quét canvas, trạng thái lỗi/đang tải, nhiều tab

**Cách làm.** (1) Quét tự động mọi chuỗi chữ của 151 file canvas, đối chiếu với `lib/copy/vi.ts`, mã nguồn và nội dung; 97 canvas có chuỗi không khớp, phần lớn là số liệu động, nội dung các Phase sau (Từ vựng, Ngữ pháp, Kanji, Ghép cặp, Sắp xếp câu) hoặc bài kiểm tra đầu vào (đã quyết định bỏ). Phần còn lại đã đối chiếu tay với `docs/implementation-plan.md` để loại những mục đã được ghi là lệch. (2) Chặn và làm chậm Firestore trong trình duyệt mới. (3) Hai tab cùng một người học.
**Chưa chạy được:** gây lỗi render thật (chưa thử), đăng xuất ở tab này khi tab kia đang mở, đổi mục tiêu ở tab này rồi xem tab kia (kịch bản đổi mục tiêu bị kẹt vì chọn sai phần tử, đã bỏ).

### Phát hiện

- **L2-9 (Khó hiểu). Không có màn lỗi chung.** Canvas `ServerErrorMobile` ("Có lỗi từ phía mình", tiến độ trên máy vẫn an toàn, mã lỗi để sao chép). Trong `app/` chỉ có `not-found.tsx` và `layout.tsx`, không có `error.tsx` hay `global-error.tsx` (`docs/conventions.md` có ghi `error.tsx` trong cây thư mục). Lỗi khi hiển thị sẽ ra màn lỗi mặc định của Next, không tiếng Việt, không có nút thử lại. Chưa gây lỗi thật để xác nhận.
  - **Đã sửa.** `app/error.tsx` (Thử lại, Về trang chủ, mã `KJ-<digest>` bấm để sao chép, toast "Đã sao chép mã lỗi") và `app/global-error.tsx` (style inline vì không có CSS toàn cục). Chưa gây được lỗi render thật trong trình duyệt; mới kiểm tra mã lỗi bằng unit test. Lệch canvas: mã lỗi là `KJ-<digest>` khi Next cung cấp, nếu không là `KJ-500`.
- **L2-10 (Nhỏ, quy ước). Trang 404 trơ.** `app/not-found.tsx` viết cứng chữ trong JSX (trái quy ước `lib/copy/vi.ts`), không biểu tượng, không câu giải thích, nút trỏ về `/`; canvas `NotFoundMobile` có biểu tượng, "Không tìm thấy trang này", câu "Đường dẫn có thể đã đổi hoặc gõ sai…" và nút về trang chủ.
  - **Đã sửa.** `app/not-found.tsx` theo `NotFoundMobile`, chữ trong `vi.notFoundPage`, nút trỏ `/home/` và `/roadmap/`; có e2e và axe. Lệch canvas: biểu tượng kính lúp dùng nền xanh nhạt (canvas dùng biểu tượng riêng).
- **L2-11 (Khó hiểu). Không có phản hồi khi lưu.** Không có chuỗi "Đã lưu" nào và không có thành phần toast trong `components/ui` (canvas `ToastsMobile`: "Đã lưu mục tiêu mới", "Không lưu được. Mình sẽ thử lại.", "Đã sao chép mã lỗi"). Đổi mục tiêu hoặc giờ nhắc ở Cài đặt không báo gì cho người học.
  - **Đã sửa.** `stores/toast.store.ts` + `components/ui/toast-host.tsx` (gắn ở root layout, trên thanh điều hướng; thành công tự tắt sau `ui.toast_duration_ms`, lỗi hoặc có hành động thì giữ lại). Cài đặt nhắc học báo "Đã lưu mục tiêu mới" / "Đã lưu cài đặt nhắc học", lỗi ghi hiện toast "Không lưu được. Mình sẽ thử lại." kèm Thử lại. Chưa có toast "Hoàn tác" và "offline" của canvas vì chưa có chỗ dùng.
- **L2-12 (Khó hiểu). Ghi thất bại không hiện ngoài trang Tài khoản.** `syncInBackground` chỉ ghi `console.error` và đặt trạng thái đồng bộ "lỗi"; trạng thái này chỉ thấy ở trang Tài khoản (đã biết ở N5). Canvas `LearnStates` có "Chưa lưu được tiến độ. Bạn vẫn học tiếp được, mình sẽ thử lưu lại." trong bài học; chưa có. Dải "Không có kết nối" (N5) chỉ phủ trường hợp offline, không phủ khi mạng có mà ghi bị từ chối.
  - **Đã sửa.** `components/feedback/sync-error-banner.tsx` gắn trong `SessionGate` nên hiện ở mọi màn (kể cả bài học): "Chưa lưu được tiến độ lên máy chủ. Bạn vẫn học tiếp được, tiến độ vẫn nằm trên máy này." kèm nút Đóng. Cài đặt: khi ghi lỗi thì toast "Đã lưu" bị gỡ và hiện toast lỗi có Thử lại. Lệch canvas: không có nút "Thử lại" trong dải vì SDK không tự ghi lại được thao tác đã bị từ chối, nên câu "mình sẽ thử lưu lại" bị bỏ để không hứa suông; chưa có gợi ý xuất bản sao lưu.
- **L2-13 (Nhỏ). Home tablet/desktop chỉ là cột đơn.** Canvas `HomeTablet`/`Main` có thêm biểu đồ "7 ngày gần nhất", tiến độ "Lộ trình N5 · 7 / 35 bài", danh sách "Cần ôn hôm nay", "Mới mở khóa". `docs/implementation-plan.md` chỉ ghi lệch về nhiệm vụ và điểm, chưa ghi các khối này.
- **L2-14 (Nhỏ). Một số điểm của canvas Phase 2 bị bỏ mà chưa ghi.** Home lần đầu thiếu "Bỏ qua hướng dẫn" và gợi ý "Đây là bài học tiếp theo của bạn"; onboarding desktop thiếu liên kết "Bỏ qua thiết lập" (và "Xem trước lộ trình" ở màn chào).
- **L2-15 (Khó hiểu). Không có lời mời đăng ký sau bài đầu tiên.** Canvas `InviteMobile`/`InviteDesktop` ("Bài đầu tiên xong rồi. Giữ tiến độ của bạn an toàn", ba lợi ích, "Đăng ký bằng email", "Bạn vẫn học bình thường nếu để sau"). Hiện lời mời chỉ có ở thẻ trên Hành trình dành cho khách, nên người học không gặp đúng lúc vừa xong bài.
- **L2-16 (Nhỏ). Màn Luyện tập đang chọn chế độ vẫn nằm trong cây DOM của hub phía sau** (trong khi hộp thoại đã làm trang sau `inert`), nên các thử nghiệm đọc `main` thấy cả hai. Không ảnh hưởng người dùng; ghi lại để khỏi nhầm khi viết test.

### Đã tốt (ghi nhận thêm)

- Firestore bị chặn hẳn: Home, Lộ trình, Ôn tập hiện ngay "Không có kết nối mạng. Tiến độ của bạn vẫn được lưu trên máy và sẽ đồng bộ sau" kèm nút Thử lại.
- Firestore rất chậm (40 giây mỗi yêu cầu): khung chờ xám (khớp `HomeLoadingMobile`) hiện ngay, sau khoảng 10 giây chuyển sang lỗi có nút Thử lại; không bị treo vô hạn.
- Hai tab: tab thứ hai dùng chung phiên đăng nhập, không cần đăng nhập lại. Home ở tab kia không tự cập nhật khi tab này vừa ôn xong (chỉ cập nhật khi chuyển trang); chấp nhận được.

### Chưa review ở lớp 2

Đăng xuất ở một tab khi tab kia mở; đổi cài đặt giữa hai tab; gây lỗi render thật; xem bằng mắt toàn bộ màn desktop và tablet so với canvas; các màn của Phase sau và bài kiểm tra đầu vào.
