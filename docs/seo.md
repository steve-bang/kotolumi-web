# SEO

Phạm vi: chỉ trang landing (`/`) được index. Toàn bộ phần học là dữ liệu riêng của từng thiết bị, render phía client, nên `noindex`.

## Quyết định

| Trang | Index | Cách làm |
|---|---|---|
| `/` | Có (chỉ bản production) | `app/page.tsx`: title tuyệt đối, description, canonical, Open Graph, JSON-LD (WebSite, Course miễn phí, FAQPage lấy đúng nội dung FAQ hiển thị) |
| `/terms/`, `/privacy/` | Có (chỉ bản production) | `app/terms`, `app/privacy`, nằm trong sitemap và được `robots.txt` cho phép |
| Mọi trang trong `app/(app)` | Không | `robots: noindex, nofollow` ở `app/(app)/layout.tsx` |
| 404 | Không | Mặc định `noindex` ở root layout, có title riêng |
| Dev và preview | Không | `NEXT_PUBLIC_ALLOW_INDEXING` khác `true` thì `robots.txt` chặn tất cả và landing cũng `noindex` |

Mặc định ở `app/layout.tsx` là `noindex`; chỉ landing tự bật `index` và chỉ khi `ALLOW_INDEXING`. Thêm một trang công khai mới nghĩa là: bật `index` trong metadata của trang, thêm vào `app/sitemap.ts`, và nới `allow` trong `app/robots.ts`.

## Tệp

- `lib/seo/site.ts`: origin, cờ indexing, `absoluteUrl`. `lib/seo/json-ld.ts`: dữ liệu có cấu trúc, thoát `<`.
- `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts` (tĩnh, xuất ra `out/`).
- `app/icon.png`, `app/apple-icon.png`, `public/icon-192.png`, `public/icon-512.png`: sinh từ `public/brand/mark.png`.
- `public/brand/og.png` (1200×630): ảnh chia sẻ. Chuỗi chữ lấy từ `vi.seo`; nếu đổi lời, tạo lại ảnh.
- Chuỗi SEO nằm trong `vi.seo`.

## Việc cần làm bằng tay khi ra mắt

1. Đặt biến GitHub `PROD_SITE_URL` (và `DEV_SITE_URL`) trước khi deploy.
2. Thêm tên miền vào Firebase Hosting; đảm bảo chỉ một phiên bản (có hoặc không `www`) trả 200, bản kia chuyển hướng 301.
3. Khai báo sitemap trong Google Search Console và kiểm tra bằng Rich Results Test.
4. Đặt `PROD_CONTACT_EMAIL` và `PROD_OPERATOR_NAME`; nhờ luật sư rà soát nội dung hai trang pháp lý (`lib/copy/legal.ts`) trước khi ra mắt.

## Giới hạn đã biết

- Bản xem trước lộ trình trên landing tải dữ liệu phía client, nên không nằm trong HTML ban đầu. Nội dung chính (tiêu đề, lợi ích, 3 bước, FAQ) đã nằm trong HTML tĩnh.
- Chưa có nội dung công khai theo từng bài (ví dụ trang bảng chữ cái). Đây là cơ hội SEO lớn nhất sau này, vì dữ liệu bài học là JSON tĩnh có thể dựng thành trang tĩnh.
