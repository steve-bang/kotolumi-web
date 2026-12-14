# Kế hoạch blog SEO

Lập ngày 2026-12-14. Trạng thái: **mới là kế hoạch, chưa triển khai**.

## Mục tiêu

Kéo người Việt đang tìm cách học tiếng Nhật từ Google về BoostJuku, rồi dẫn họ vào học thử.

## Hiện trạng

- Web chưa có blog. Chỉ `/`, `/terms/`, `/privacy/` được index (xem `docs/seo.md`).
- `app/robots.ts` chặn mọi đường dẫn khác, `app/sitemap.ts` chỉ liệt kê ba trang trên.

## Việc kỹ thuật (làm trước khi đăng bài)

- [ ] Dựng `/blog/` và `/blog/[slug]/` bằng static export (`generateStaticParams`), bài viết bằng Markdown.
- [ ] Mỗi bài có title, description, canonical, Open Graph, JSON-LD `Article`; bật `index` khi `ALLOW_INDEXING`.
- [ ] Thêm `/blog/` vào `allow` trong `app/robots.ts` và thêm từng bài vào `app/sitemap.ts`.
- [ ] Gắn link từ landing page sang blog.
- [ ] Nút "Học thử" cuối bài dẫn vào bài học tương ứng; liên kết chéo giữa các bài.
- [ ] Kiểm tra `PROD_SITE_URL` khớp địa chỉ thật (`boostjuku.com` đang chuyển hướng về `www.boostjuku.com`).
- [ ] Khai báo sitemap trong Google Search Console.
- [ ] Cập nhật `docs/seo.md`.

## Danh sách bài, theo thứ tự ưu tiên

| # | Tiêu đề | Người đọc tìm gì | Trạng thái |
|---|---|---|---|
| 1 | Bảng chữ cái Hiragana đầy đủ, có âm thanh và cách đọc kiểu Việt | bảng chữ cái tiếng Nhật | Chưa viết |
| 2 | Bảng Katakana đầy đủ, khác Hiragana thế nào? | bảng katakana | Chưa viết |
| 3 | Lộ trình tự học tiếng Nhật từ số 0 đến N5, mỗi ngày 20 phút | tự học tiếng Nhật | Chưa viết |
| 4 | 7 cặp chữ Hiragana, Katakana dễ nhầm nhất và cách phân biệt | phân biệt シ ツ, ソ ン, ぬ め | Chưa viết |
| 5 | Âm đục, bán đục, âm ghép: học sao cho không rối | âm đục trong tiếng Nhật | Chưa viết |
| 6 | 8 lỗi phát âm người Việt hay mắc khi học tiếng Nhật | phát âm tiếng Nhật | Chưa viết |
| 7 | Cách đọc giờ trong tiếng Nhật, kèm các trường hợp đặc biệt | cách đọc giờ tiếng Nhật | Chưa viết |
| 8 | Số đếm tiếng Nhật và cách đếm người, đồ vật | số đếm tiếng Nhật | Chưa viết |
| 9 | Lặp lại ngắt quãng là gì, áp dụng vào học chữ Nhật ra sao | cách nhớ chữ tiếng Nhật | Chưa viết |
| 10 | Đọc biển hiệu, thực đơn, tên ga khi mới đến Nhật | tiếng Nhật thực tế | Chưa viết |

Cụm "người đọc tìm gì" và thứ tự ưu tiên là phán đoán, **chưa có số liệu lượt tìm kiếm**.

## Thứ tự làm

1. Phần kỹ thuật và bài 1.
2. Bài 2, 4, 6 (cụ thể hơn, tận dụng được âm thanh và bài luyện có sẵn).
3. Các bài còn lại, 1–2 bài mỗi tuần.
4. Sau vài tuần, xem Search Console để chọn đề tài tiếp theo.

## Quy tắc nội dung

- Phần tiếng Nhật phải được kiểm tra trước khi đăng; không đăng hàng loạt bài AI viết mà chưa đọc lại.
- Bài 10 dùng nội dung `content/real-life/`, hiện **chưa được người biết tiếng Nhật rà soát**.
- Không hứa nội dung web chưa có (ngữ pháp, Kanji, đọc, nghe).

## Kéo link về

- Bài "Mình xây BoostJuku như thế nào" trên steve-bang.com.
- Chia sẻ bài hữu ích vào các nhóm học tiếng Nhật.

## Trang đã có trên cùng chủ đề (tham khảo)

- https://prepedu.com/vi/blog/bang-chu-cai-hiragana
- https://univext.com/vi/blog/462/huong-dan-bang-chu-cai-tieng-nhat-hiragana-katakana
- https://quantrimang.com/cuoc-song/bang-chu-cai-tieng-nhat-161654
