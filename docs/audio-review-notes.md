# Ghi chú cần kiểm tra

Ghi ngày 2026-12-13, sau đợt thêm file âm thanh. Đánh dấu vào ô khi đã kiểm tra xong.

## 1. Nghe lại file âm thanh

File được cắt tự động từ bản đọc gộp và **chưa được nghe kiểm tra**. Các mục dưới đây là chỗ dễ lỗi, chưa chắc đã sai.

### Từ bị đọc ngắt đôi, đã ghép lại (`public/audio/vocab/`)

- [ ] きゅうじゅうきゅう (`kyuujuukyuu.mp3`)
- [ ] さんにん (`sannin.mp3`), よにん (`yonin.mp3`), ごにん (`gonin.mp3`), ろくにん (`rokunin.mp3`), なんにん (`nannin.mp3`)

Nếu nghe rời rạc: tạo riêng lại bằng chữ Hán (三人, 四人, 五人, 六人, 何人), chú ý 四人 đọc là "yo-nin".

### Dễ bị đọc sai (`public/audio/vocab/`)

- [ ] こんにちは (`konnichiwa.mp3`), こんばんは (`konbanwa.mp3`): は đọc là "wa"
- [ ] は, răng (`ha.mp3`): đọc là "ha"
- [ ] め (`me.mp3`), て (`te.mp3`): từ một âm
- [ ] いちじ, にじ, よじ, しちじ, くじ, じゅうにじ, なんじ (`ichiji`, `niji`, `yoji`, `shichiji`, `kuji`, `juuniji`, `nanji`)
- [ ] はん (`han.mp3`): không bị cụt
- [ ] Khớp kém nhất với giọng tham chiếu: じょうず (`jouzu.mp3`), ざんねん (`zannen.mp3`), どれ (`dore.mp3`), だれ (`dare.mp3`), だいじょうぶ (`daijoubu.mp3`)

### Kana (`public/audio/hiragana/`)

- [ ] び, ぱ, ぴ, ぷ, ぺ, ぽ (`bi`, `pa`, `pi`, `pu`, `pe`, `po`): đoạn gốc rất ngắn, dễ cụt âm
- [ ] Âm ghép (`kya.mp3`…): đọc liền một âm, không phải "ki-ya"
- [ ] `public/audio/katakana/`: nguồn là file `hiragana_audio.zip`, khác nội dung với 46 file Hiragana cũ (trừ `n`, `wo`). Kiểm tra giọng có đồng nhất không

## 2. Giọng đọc chưa đồng nhất

| Nhóm | Giọng |
|---|---|
| 46 âm cơ bản (`hiragana/`, `katakana/`) | Không ghi lại |
| 56 âm đục, bán đục, âm ghép | Kuon |
| 386 từ vựng đầu (コーヒー đến ちかく) | Otani |
| 85 từ vựng cuối (とおい đến ぜんぜん) | Ishibashi |

- [ ] Quyết định có tạo lại 85 từ cuối bằng giọng Otani hay không

## 3. Ví dụ trong bài giảng chưa có file

Phần này vẫn dùng giọng trình duyệt. Có 95 mục khác nhau, 60 mục trùng chữ đã có file, 35 mục cần thu thêm. Muốn dùng file phải sửa `lib/content/schema.ts` và `features/lesson/components/lecture-step.tsx`.

| Nội dung | Bài đầu tiên |
|---|---|
| あい | `lesson.hira-a` |
| ぼく | `lesson.hira-b` |
| たべる | `lesson.hira-b` |
| いちご | `lesson.hira-g` |
| かぎ | `lesson.hira-g` |
| ほし | `lesson.hira-h` |
| いけ | `lesson.hira-k` |
| こい | `lesson.hira-k` |
| もも | `lesson.hira-m` |
| まめ | `lesson.hira-m` |
| むかし | `lesson.hira-m` |
| のり | `lesson.hira-n` |
| ぱん | `lesson.hira-p` |
| ぷりん | `lesson.hira-p` |
| さくら | `lesson.hira-r` |
| いろ | `lesson.hira-r` |
| てら | `lesson.hira-r` |
| りす | `lesson.hira-r` |
| さけ | `lesson.hira-s` |
| たこ | `lesson.hira-t` |
| つき | `lesson.hira-t` |
| こたつ | `lesson.hira-t` |
| みかん | `lesson.hira-wn` |
| ゆめ | `lesson.hira-y` |
| きゃく | `lesson.hira-yoon-1` |
| しょくじ | `lesson.hira-yoon-1` |
| こんにゃく | `lesson.hira-yoon-2` |
| ちょうちょ | `lesson.hira-yoon-2` |
| ひゃくえん | `lesson.hira-yoon-3` |
| みょうじ | `lesson.hira-yoon-3` |
| りゅう | `lesson.hira-yoon-4` |
| びょうき | `lesson.hira-yoon-5` |
| じかん | `lesson.hira-z` |
| すずめ | `lesson.hira-z` |
| ひざ | `lesson.hira-z` |

## 4. Vấn đề trong code (xem ngày 2026-12-12, chỉ các phần chính)

- [ ] **Nghiêm trọng:** `enterAccount` trong `stores/session-actions.ts`. Nếu đọc dữ liệu lỗi sau khi Firebase đã đổi sang tài khoản mới, app vẫn giữ uid khách; đăng nhập lại bị `permission-denied` và tiến độ khách có thể mất. Đã tái hiện bằng test với Firebase mock.
- [ ] Dữ liệu khách chờ hợp nhất chỉ nằm trong `sessionStorage`, đóng tab là mất.
- [ ] `firebase/firestore.rules` không kiểm tra dữ liệu ghi vào `users/{uid}`; không thấy App Check trong code.
- [ ] Workflow deploy production không chạy test trước khi deploy.

## 5. Khác

- [ ] `content/real-life/` (`menu.json`, `sign.json`, `station.json`) chưa được người biết tiếng Nhật duyệt.
- [ ] Chưa chạy `npm run test:e2e` sau khi thêm audio.
