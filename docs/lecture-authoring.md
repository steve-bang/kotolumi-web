# Soạn bài giảng (bước `lecture`)

Mỗi bài học có thể bắt đầu bằng một bước **Bài giảng** (giáo viên giảng trước khi học thẻ). Người học đọc rồi bấm "Bắt đầu học", hoặc bỏ qua bằng liên kết "Bỏ qua, vào học luôn". Bài ôn tập (chỉ có câu hỏi) không cần bài giảng.

## Tình trạng

| Nhóm bài | Bài giảng |
|---|---|
| Hiragana (20 bài học) | Đã soạn |
| Katakana, 46 chữ cơ bản (10 bài, ア đến ワ・ヲ・ン) | Đã soạn |
| Katakana, âm đục, bán đục, âm ghép (10 bài) | Đã soạn |
| Hai bài ー, ッ và từ vựng Phase 3: 8 bài đầu (chào hỏi, số 0 đến 10, ngày trong tuần, thời điểm, gia đình) | Đã soạn |
| Từ vựng Phase 3, các bài còn lại | Chưa |

Toàn bộ nội dung do Claude soạn, chưa có người rành tiếng Nhật rà soát.

## Thêm bài giảng cho một bài

1. Mở `content/lessons/lesson.<mã>.json`, thêm bước này **lên đầu** mảng `steps`:

```json
{
  "kind": "lecture",
  "label": "Bài giảng",
  "title": "Tiêu đề bài giảng",
  "lead": "Một câu nêu mục tiêu.",
  "minutes": 3,
  "blocks": [ ... ]
}
```

2. Mở `content/roadmap.json`, trong mục của bài đó thêm `"Bài giảng"` vào đầu `steps` (build sẽ báo lỗi nếu hai nơi không khớp).
3. `npm run content:build` và `npx vitest run` để kiểm tra.

## Các loại khối (`blocks`, 2 đến 10 khối)

| `type` | Dùng để | Trường |
|---|---|---|
| `text` | Giải thích bằng đoạn văn (đoạn cách nhau bằng một dòng trống) | `heading?`, `body` (tối đa 700 ký tự) |
| `glyphs` | Các chữ lớn, kèm cách đọc | `heading?`, `items: [{ ch, caption? }]` (tối đa 12) |
| `examples` | Ví dụ có nút nghe | `heading?`, `items: [{ jp, romaji?, vi, speak? }]` (tối đa 6) |
| `compare` | Bảng hai cột để so sánh | `heading?`, `columns: [a, b]`, `rows: [[a, b], ...]` (tối đa 8) |
| `list` | Danh sách ý hoặc các bước | `heading?`, `ordered?`, `items` (tối đa 8) |
| `callout` | Hộp nhấn mạnh | `tone`: `tip` (Mẹo), `watch` (Cần chú ý), `culture` (Văn hóa); `body` |
| `summary` | Khối "Ghi nhớ" cuối bài | `items` (tối đa 5) |

Nên đa dạng: không bài nào cũng dùng đủ các khối. Mỗi bài giảng nên đọc xong trong 2 đến 4 phút.

## Quy tắc nội dung

- Ví dụ chỉ dùng chữ và từ **đã học ở các bài trước** (Hiragana theo thứ tự trong lộ trình).
- Không viết khẳng định chưa chắc chắn về tiếng Nhật; ghi chú những điểm cần người bản ngữ rà soát vào `docs/vocabulary-review-sheet.md` hoặc phiếu rà soát tương ứng.
- Chuỗi hiển thị cố định (nhãn nút, tiêu đề hộp) nằm ở `lib/copy/vi.ts`, khối `lesson`.

## Âm thanh ghi sẵn

Chữ nào có trường `audio` (đường dẫn dạng `/audio/hiragana/ka.mp3`, file nằm trong `public/audio/`) thì phát file đó; chữ không có thì đọc bằng giọng tiếng Nhật của trình duyệt. Hiện mọi chữ kana đều có file: `hiragana/` chứa 46 chữ cơ bản và 56 âm đục, bán đục, âm ghép (Katakana dùng chung 56 file này), `katakana/` chứa 46 chữ Katakana cơ bản. Mọi từ vựng (471 từ) đều có file trong `vocab/`; ví dụ trong bài giảng vẫn dùng giọng trình duyệt. Muốn thêm file: bỏ mp3 vào `public/audio/<nhóm>/`, thêm `audio` cho chữ trong file bài học; test `curriculum.test.ts` sẽ báo nếu đường dẫn sai.
