# Báo cáo nội dung thi JLPT N5 để làm tính năng thi thử

Cập nhật: 2026-12-18. Nguồn gốc: báo cáo nghiên cứu nội dung thi JLPT N5 để làm tính năng thi thử (F9).

## Tóm tắt

JLPT N5 là bài thi trắc nghiệm 3 phần, 90 phút, khoảng 67 câu. Thí sinh đậu khi tổng điểm từ 80/180 trở lên và mỗi mục điểm đạt mức sàn (38/120 và 19/60). Điểm là điểm quy đổi theo lý thuyết ứng đáp câu hỏi (IRT), không phải cộng điểm từng câu.

| Mục | Giá trị thực tế |
| --- | --- |
| Thời gian | 90 phút: Từ vựng 20 + Ngữ pháp・Đọc hiểu 40 + Nghe hiểu 30 |
| Số câu (ước lượng) | Khoảng 67: 21 + 22 + 24. Số thật có thể lệch nhẹ mỗi kỳ |
| Hình thức | Toàn bộ trắc nghiệm, chấm máy. Không thi nói, không thi viết |
| Thang điểm | 0–180 = Kiến thức ngôn ngữ・Đọc (0–120) + Nghe (0–60) |
| Điều kiện đậu | Tổng ≥ 80, và Kiến thức ngôn ngữ・Đọc ≥ 38, và Nghe ≥ 19 |
| Tương ứng CEFR | A1 (bảng điểm ghi cho người đậu từ kỳ 12/2025) |
| Kỳ thi | Tháng 7 và tháng 12 mỗi năm, Chủ nhật đầu tháng |

Các con số về giờ thi, điểm đậu và cách chấm lấy từ trang chính thức của JLPT. Số câu theo từng dạng lấy từ thông báo năm 2020 của JLPT qua trang trung gian, vì jlpt.jp đang bảo trì lúc nghiên cứu (xem mục Nguồn và độ tin cậy).

## Cấu trúc bài thi và thời gian

N5 có 3 phần thi làm liên tiếp, tổng 90 phút. Từ kỳ thi tháng 12/2020, JLPT rút ngắn thời gian và giảm số câu ở hai phần đầu của N4 và N5; phần Nghe giữ nguyên.

| Phần thi | Thời gian | Số câu (ước lượng) | Tính vào mục điểm |
| --- | --- | --- | --- |
| 1. Kiến thức ngôn ngữ (Từ vựng) 文字・語彙 | 20 phút | 21 | Kiến thức ngôn ngữ・Đọc (0–120) |
| 2. Kiến thức ngôn ngữ (Ngữ pháp)・Đọc hiểu 文法・読解 | 40 phút | 22 | Kiến thức ngôn ngữ・Đọc (0–120) |
| 3. Nghe hiểu 聴解 | 30 phút | 24 | Nghe (0–60) |
| Tổng | 90 phút | 67 | 0–180 |

- Thời gian phần Nghe có thể chênh nhẹ theo độ dài băng ghi âm. JLPT cũng ghi rõ thời gian từng phần có thể thay đổi.
- Trước tháng 12/2020, N5 thi 25 + 50 + 30 = 105 phút. Nhiều trang còn ghi 105 phút hoặc khoảng 97 câu: đó là thông tin cũ, không dùng cho tính năng thi thử.
- Số câu thực tế mỗi kỳ có thể lệch nhẹ so với số ước lượng của JLPT, và JLPT cho biết số ước lượng này cũng có thể đổi.

## Cách chấm điểm và điều kiện đậu

N5 có hai mục điểm chứ không phải ba. Hai phần thi đầu (Từ vựng, Ngữ pháp・Đọc hiểu) được gộp thành một mục. Thí sinh đậu khi đạt đủ cả điểm tổng lẫn mức sàn của từng mục.

| Mục điểm | Thang | Điểm sàn (tối thiểu) | Tỉ lệ so với thang |
| --- | --- | --- | --- |
| Kiến thức ngôn ngữ (Từ vựng/Ngữ pháp)・Đọc hiểu | 0–120 | 38 | 31,7% |
| Nghe hiểu | 0–60 | 19 | 31,7% |
| Tổng | 0–180 | 80 | 44,4% |

- Nếu một mục dưới điểm sàn thì trượt, dù tổng điểm cao đến đâu. Người bỏ thi một phần cũng tự động trượt.
- Điểm là **điểm quy đổi (scaled score)** theo lý thuyết ứng đáp câu hỏi (IRT). Điểm được tính từ mẫu trả lời đúng/sai của từng người, không cộng điểm các câu đúng. Vì vậy hai người đúng cùng số câu có thể ra điểm khác nhau, và JLPT nói rõ người đúng nhiều câu vẫn có thể nhận điểm khá khiêm tốn.
- Điểm được cân bằng giữa các kỳ thi cùng cấp, nên cùng năng lực thì cùng điểm dù đề dễ hay khó. JLPT không công bố bảng quy đổi từ số câu đúng sang điểm, và các đề thi cùng đáp án không được công khai.
- Bảng điểm còn có “thông tin tham khảo” là tỉ lệ trả lời đúng của từng mục, xếp A (trên 66%), B (34–66%), C (dưới 34%). Đây là thông tin duy nhất gắn trực tiếp với số câu đúng.
- Từ kỳ thi tháng 12/2025, bảng điểm ghi thêm cấp CEFR cho người đậu: N5 đạt từ 80 điểm được ghi A1. Người trượt không được ghi cấp CEFR.

## Dạng câu hỏi từng phần (mondai)

N5 có 14 dạng câu hỏi: 4 dạng từ vựng, 6 dạng ngữ pháp và đọc hiểu, 4 dạng nghe. Mỗi dạng là một “mondai” riêng trên tập đề. Số câu dưới đây là số ước lượng (about) theo số liệu trích từ thông báo năm 2020 của JLPT, đọc qua trang trung gian (xem mục Nguồn và độ tin cậy).

### Phần 1: Từ vựng (20 phút, 21 câu)

| Dạng | Tiếng Nhật | Thí sinh phải làm gì | Số câu |
| --- | --- | --- | --- |
| Đọc kanji | 漢字読み | Chọn cách đọc (hiragana) của từ viết bằng kanji | 7 |
| Cách viết | 表記 | Chọn cách viết (kanji, katakana) đúng của từ cho bằng hiragana | 5 |
| Từ theo ngữ cảnh | 文脈規定 | Chọn từ thích hợp điền vào chỗ trống trong câu | 6 |
| Diễn đạt tương đương | 言い換え類義 | Chọn câu/từ có nghĩa gần nhất với từ gạch chân | 3 |

Dạng “cách dùng từ” (用法) có ở N4 trở lên, không có ở N5.

### Phần 2: Ngữ pháp và đọc hiểu (40 phút, 22 câu)

| Dạng | Tiếng Nhật | Thí sinh phải làm gì | Số câu |
| --- | --- | --- | --- |
| Chọn dạng ngữ pháp | 文法形式の判断 | Chọn trợ từ/dạng ngữ pháp đúng cho chỗ trống | 9 |
| Sắp xếp câu | 文の組み立て | Sắp xếp 4 mảnh thành câu đúng, chọn mảnh ở vị trí dấu ★ | 4 |
| Ngữ pháp trong đoạn văn | 文章の文法 | Điền biểu đạt thích hợp vào chỗ trống của đoạn văn ngắn | 4 |
| Đọc hiểu đoạn ngắn | 内容理解（短文） | Đọc đoạn văn ngắn khoảng 80 ký tự, trả lời câu hỏi nội dung | 2 |
| Đọc hiểu đoạn vừa | 内容理解（中文） | Đọc đoạn vừa khoảng 250 ký tự, trả lời câu hỏi nội dung | 2 |
| Tìm thông tin | 情報検索 | Lấy thông tin cần thiết từ thông báo, lịch, quảng cáo khoảng 250 ký tự | 1 |

### Phần 3: Nghe hiểu (30 phút, 24 câu)

| Dạng | Tiếng Nhật | Thí sinh phải làm gì | Số câu |
| --- | --- | --- | --- |
| Hiểu nhiệm vụ | 課題理解 | Nghe hội thoại, xác định việc cần làm tiếp theo | 7 |
| Hiểu điểm chính | ポイント理解 | Nghe với câu hỏi đã cho trước, chọn đúng ý cần tìm | 6 |
| Biểu đạt lời nói | 発話表現 | Nhìn tình huống (tranh), chọn câu nên nói | 5 |
| Đáp lời tức thì | 即時応答 | Nghe câu ngắn như câu hỏi, chọn câu đáp thích hợp | 6 |

Một số chi tiết chưa đối chiếu được với trang chính thức vì jlpt.jp đang bảo trì: độ dài đoạn văn (80 và 250 ký tự), mô tả ngắn từng dạng nghe và số phương án trả lời. Đề cũ trước 12/2020 có nhiều câu hơn hẳn (ví dụ Từ vựng từng có 12 câu đọc kanji, 8 câu cách viết, 10 câu ngữ cảnh, 5 câu tương đương).

## Ghi chú chi tiết từng dạng câu hỏi

Mỗi dạng cần cách ra đề, cách hiển thị và cách chấm riêng. Các bảng dưới đây ghi cách làm từng dạng, phần nào có thể sinh đề từ nội dung hiện có và phần nào bắt buộc soạn tay. Mô tả giao diện làm bài là đề xuất, chưa kiểm chứng với đề thi thật.

### Phần 1: Từ vựng (7 + 5 + 6 + 3 câu)

| Dạng | Cách ra đề | Nguồn tạo đề | Lưu ý khi soạn |
| --- | --- | --- | --- |
| 漢字読み (7) | Câu ngắn có một từ kanji gạch chân; chọn cách đọc hiragana | Cần kanji N5 (Phase 5, chưa có). Soạn tay, hoặc sinh từ thẻ từ khi có trường kanji | Đáp án nhiễu là cách đọc dễ nhầm (đục/thanh, trường âm, âm ngắt), không phải chuỗi vô nghĩa |
| 表記 (5) | Câu có từ hiragana gạch chân; chọn cách viết kanji hoặc katakana đúng | Cần thêm trường kanji cho từ vựng (thẻ từ hiện chỉ có kana) | Nhiễu là kanji gần giống, hoặc katakana sai ッ và ー |
| 文脈規定 (6) | Câu có chỗ trống; chọn từ hợp ngữ cảnh | Sinh được: che từ đích trong câu ví dụ (trường example) của từ vựng, lấy 3 nhiễu cùng loại từ | Phải rà soát để chỉ có một đáp án đúng; câu ví dụ hiện có có thể khớp nhiều từ |
| 言い換え類義 (3) | Câu có từ gạch chân; chọn câu cùng nghĩa | Soạn tay, khó sinh tự động | Cần cặp đồng nghĩa hoặc cách nói tương đương trong phạm vi N5 |

### Phần 2: Ngữ pháp và đọc hiểu (9 + 4 + 4 + 2 + 2 + 1 câu)

| Dạng | Cách ra đề | Nguồn tạo đề | Lưu ý khi soạn |
| --- | --- | --- | --- |
| 文法形式の判断 (9) | Câu có một chỗ trống; chọn trợ từ hoặc dạng ngữ pháp | Soạn tay theo danh sách điểm ngữ pháp Phase 4, gắn mã grammar.\* | Nhiễu là trợ từ hợp lệ khác (は, が, を, に, で, へ, と, も); tránh hai đáp án cùng đúng |
| 文の組み立て ★ (4) | Sắp 4 mảnh thành câu đúng, chọn mảnh nằm ở ô ★ | Soạn tay | Lưu thứ tự đúng của cả 4 mảnh và vị trí ★; build kiểm tra ghép lại thành câu hợp lệ; chấm theo mảnh ở ô ★ |
| 文章の文法 (4) | Đoạn ngắn có nhiều chỗ trống đánh số, mỗi chỗ là một câu | Soạn tay | Một đoạn là một nhóm câu dùng chung đoạn văn; số câu tính theo chỗ trống |
| 内容理解 đoạn ngắn (2) | Đoạn khoảng 80 ký tự và câu hỏi nội dung | Soạn tay | Chỉ dùng từ trong phạm vi N5; furigana cho kanji cần kiểm tra với đề mẫu |
| 内容理解 đoạn vừa (2) | Đoạn khoảng 250 ký tự và câu hỏi nội dung | Soạn tay | Như trên; một đoạn có thể kèm nhiều câu, nên dùng nhóm câu |
| 情報検索 (1) | Tài liệu (thông báo, lịch, quảng cáo) khoảng 250 ký tự; hỏi tìm thông tin | Soạn tay | Cần hiển thị bảng hoặc tờ rơi; câu hỏi thường có điều kiện (ngày, giá) nên soạn sao cho chỉ một đáp án đúng |

### Phần 3: Nghe hiểu (7 + 6 + 5 + 6 câu)

| Dạng | Cách ra đề | Nguồn tạo đề | Lưu ý khi soạn |
| --- | --- | --- | --- |
| 課題理解 (7) | Nghe hội thoại, chọn việc cần làm tiếp theo | Thu âm kịch bản tự soạn | Lưu transcript tiếng Nhật và bản dịch để giải thích sau khi nộp; lựa chọn có thể là chữ hoặc tranh |
| ポイント理解 (6) | Nghe câu hỏi trước rồi nghe hội thoại, chọn ý đúng | Thu âm | Như trên |
| 発話表現 (5) | Xem tranh tình huống, chọn câu nên nói | Thu âm các lựa chọn | Lựa chọn có thể là âm thanh, không in chữ: schema phải cho phép lựa chọn là audio |
| 即時応答 (6) | Nghe câu ngắn, chọn câu đáp phù hợp | Thu âm | Lựa chọn là âm thanh; số lựa chọn có thể ít hơn 4, cần xem Official Practice Workbook |

Giọng đọc của trình duyệt không đủ chuẩn cho phần này, nên cần bản thu sẵn (đã nêu ở phần gợi ý). Nếu mô phỏng phần nghe như một băng liền, cần khoảng nghỉ giữa các câu; đề xuất đặt số giây nghỉ trong cấu hình thay vì cố định, vì chưa có nguồn chính thức cho thời lượng này.

### Quy tắc chung cho mọi câu

- Mỗi câu chỉ có một đáp án đúng, có giải thích tiếng Việt hiển thị sau khi nộp.
- Mỗi câu gắn danh sách mã kỹ năng (skills) trỏ tới mục đã dạy, ví dụ vocab.hon hoặc hira.ka. Nhờ vậy câu sai đưa được mục đó về hàng ôn tập, và có thể thống kê điểm yếu theo bài.
- Mọi từ và chữ trong đề phải nằm trong phạm vi đã dạy, hoặc ghi rõ ngoại lệ. Build cảnh báo khi đề dùng mục chưa có trong nội dung.
- Đề chỉ được đưa ra cho người học khi đã rà soát tiếng Nhật (cờ reviewed), giống nội dung đời thường.

## Phạm vi nội dung N5: từ vựng, kanji, ngữ pháp

JLPT không công bố danh sách từ vựng, kanji hay ngữ pháp cho từng cấp. Sau lần cải cách 2010, JLPT bỏ bản “Test Content Specifications” vì cho rằng mục tiêu là dùng ngôn ngữ để giao tiếp, chứ không phải học thuộc danh sách. Mọi danh sách N5 đang lưu hành đều là của cộng đồng, không chính thức.

Mức tham chiếu chính thức của JLPT cho N5 (mô tả so sánh với hệ cũ, N5 tương đương Level 4):

| Khía cạnh | Mức tham chiếu |
| --- | --- |
| Kanji | Khoảng 100 chữ |
| Từ vựng | Khoảng 800 từ |
| Thời gian học | Khoảng 150 giờ, tương đương nửa đầu khóa sơ cấp |
| Ngữ pháp | Nắm các yếu tố căn bản |
| Chữ viết | Hiragana, katakana và kanji cơ bản |
| Đọc | Hiểu các cụm từ và câu quen thuộc viết bằng hiragana, katakana, kanji cơ bản |
| Nghe | Hiểu hội thoại ngắn, chậm về chủ đề thường gặp trong cuộc sống và lớp học, nắm được thông tin cần thiết |

Con số 100 kanji và 800 từ lấy từ tài liệu so sánh cấp độ cũ và mới của JLPT, nên chỉ là mốc tham chiếu về độ lớn, không phải danh sách đề thi. JLPT mô tả N4 và N5 là kiến thức tiếng Nhật cơ bản học chủ yếu ở lớp.

## Lịch thi và đăng ký, đặc biệt tại Việt Nam

JLPT thi hai lần mỗi năm, vào Chủ nhật đầu tháng 7 và tháng 12. Ngày thi năm 2026 là 5/7 và 6/12. Ngày thi năm 2027 mới là dự kiến theo quy luật (4/7 và 5/12), chưa được JLPT xác nhận.

| Hạng mục | Thông tin | Mức chắc chắn |
| --- | --- | --- |
| Ngày thi 2026 | 5/7/2026 và 6/12/2026 | Chính thức (jlpt.jp) |
| Ngày thi 2027 | Dự kiến 4/7/2027 và 5/12/2027 | Chưa xác nhận |
| Điểm thi tại Việt Nam | Hà Nội, TP.HCM, Huế, Đà Nẵng | Chính thức (Quỹ Giao lưu Quốc tế Nhật Bản) |
| N5 tại Hà Nội | Đăng ký tại Trường ĐH Ngoại ngữ – ĐHQG Hà Nội (N1, N2 đăng ký tại ĐH Hà Nội) | Chính thức |
| Lệ phí 2026 | 710.000 đ/hồ sơ, mọi cấp N5–N1 | Chưa kiểm chứng với đơn vị tổ chức (nguồn trung gian) |
| Đăng ký | Khoảng 3–4 tháng trước ngày thi, thủ tục do từng đơn vị tổ chức quy định | Nguồn trung gian |
| Trả kết quả | Đầu tháng 10 (kỳ tháng 7) và đầu tháng 3 (kỳ tháng 12), qua đơn vị tổ chức | Nguồn trung gian |

- Ở nước ngoài, JLPT do đơn vị địa phương tổ chức, nên quy trình, lệ phí và thời gian đăng ký khác nhau giữa các thành phố. Phải xem thông báo của đơn vị tổ chức trước khi đăng ký.
- JLPT đăng công khai bộ đề luyện tập chính thức (Official Practice Workbook) cho N5, gồm đề ở cả ba phần và file âm thanh phần nghe. Đây là tài liệu gần đề thật nhất, vì đề và đáp án các kỳ thi thật không được công khai.

## Gợi ý cho tính năng thi thử bám sát thực tế

Bản thi thử đầy đủ phải có đủ 14 dạng câu hỏi, 67 câu, 90 phút. Hiện web mới có nội dung cho khoảng 9 trong 67 câu, nên nên làm theo chặng và chưa gọi là “thi thử N5” cho tới khi đủ nội dung.

### Những điểm cần giữ đúng với kỳ thi thật

| Thành phần | Thực tế | Đề xuất cho tính năng |
| --- | --- | --- |
| Cấu trúc | 3 phần liên tiếp: 20, 40, 30 phút | Đủ 3 phần, đồng hồ riêng từng phần, hết giờ tự chuyển phần. Thời gian từng phần đặt trong Remote Config |
| Số câu và dạng | 21 + 22 + 24 = 67, 14 dạng | Đúng số câu từng dạng như bảng ở mục trên; số câu từng dạng cũng đặt trong cấu hình để sửa khi JLPT đổi |
| Chấm điểm | Điểm quy đổi IRT, không có bảng quy đổi công khai | Không giả lập điểm 0–180 như thật. Hiển thị % đúng từng mục và mức A/B/C giống “thông tin tham khảo” của JLPT; nếu có “điểm ước tính” thì gọi rõ là ước tính |
| Điều kiện đậu | 80/180 và sàn 38/120, 19/60 | Hiển thị cả hai mục rõ ràng và nhắc: thiếu một mục là trượt. Không kết luận “đậu” hoặc “trượt” chắc chắn |
| Đề thi | Đề thật và đáp án không công khai | Tự soạn đề, dùng Official Practice Workbook chỉ để tham khảo định dạng. Không sao chép đề |
| Nghe | 30 phút, âm thanh thu sẵn (cách phát lặp lại từng dạng chưa kiểm chứng) | Cần audio thu sẵn, giọng đọc trình duyệt không đủ chuẩn cho phần này |

### Khoảng cách giữa nội dung hiện có và đề thi

| Phần đề | Số câu | Nội dung cần | Tình trạng trên web |
| --- | --- | --- | --- |
| Từ theo ngữ cảnh, diễn đạt tương đương | 9 | Từ vựng (\~800 từ tham chiếu) | Có hơn 450 từ, chưa đủ mức tham chiếu, chưa rà soát |
| Đọc kanji, cách viết | 12 | Kanji (\~100 chữ) | Chưa có (Phase 5 trống) |
| Ngữ pháp (3 dạng) | 17 | Ngữ pháp căn bản | Chưa có (Phase 4 trống) |
| Đọc hiểu (3 dạng) | 5 | Đoạn văn ngắn, thông báo | Chưa có |
| Nghe (4 dạng) | 24 | Audio thu sẵn, hội thoại | Chưa có audio thu sẵn |

### Thứ tự làm đề xuất

1. **Kiểm tra từ vựng (theo chặng):** mô phỏng phần 1 với đồng hồ 20 phút, nội dung từ vựng hiện có. Gọi là “kiểm tra”, không gọi là thi thử N5.
2. **Thêm phần Ngữ pháp・Đọc hiểu** khi có bài ngữ pháp (Phase 4) và kanji (Phase 5).
3. **Thêm phần Nghe** khi có audio thu sẵn; lúc đó mới làm đề đầy đủ 90 phút và gọi là thi thử N5.

Cách làm này khớp với ghi chú F9 trong `docs/implementation-plan.md` (không gọi là thi thử N5 cho tới khi đủ ngữ pháp và đọc).

### Việc cần chốt hoặc kiểm lại

- Đối chiếu số câu từng dạng và độ dài đoạn văn với trang jlpt.jp khi trang hoạt động lại, và xem Official Practice Workbook để biết số phương án mỗi câu.
- Quy tắc quay lại câu trước trong cùng một phần và giữa các phần: chưa tìm thấy nguồn chính thức, cần kiểm trước khi thiết kế màn làm bài.
- Quyết định có hiển thị “điểm ước tính” hay chỉ hiển thị % và mức A/B/C.
- Ai rà soát tiếng Nhật cho đề tự soạn, và nguồn audio cho phần nghe.

## Luồng thi thử như thật: từng bước từ đăng ký đến kết quả

Yêu cầu mới (2026-12-18): tính năng thi thử phải mô phỏng cả hành trình của một thí sinh, không chỉ phần làm bài. Dưới đây là luồng đề xuất, mỗi bước ghi rõ thi thật diễn ra thế nào, thi thử làm gì, và chỗ nào chưa kiểm chứng. Thi thật ở Việt Nam do trung tâm đầu mối tại địa phương nhận đăng ký, nên các bước đăng ký và nhận phiếu có thể khác tùy nơi; luồng thi thử chỉ bám khung chung.

### Nguyên tắc: giống thật về trải nghiệm, không giả mạo

- Mọi màn hình ghi rõ “Thi thử” và “không phải phiếu thi chính thức”. Không dùng logo, tên hay mẫu biểu của đơn vị tổ chức kỳ thi thật, để không ai nhầm với giấy tờ thật.
- Không thu giấy tờ tùy thân, số căn cước, thẻ thanh toán hay ảnh. Số báo danh và phòng thi là dữ liệu giả lập do app sinh ra.
- Có hai chế độ: **Mô phỏng đầy đủ** (đi hết luồng, đúng thứ tự và thời gian, không tạm dừng) và **Luyện từng phần** (làm một phần, được tạm dừng, xem đáp án ngay). Chỉ chế độ đầy đủ mới có ý nghĩa “giống thật”.

### Bảng luồng

| Bước | Thi thật | Thi thử (đề xuất) | Ghi chú |
| --- | --- | --- | --- |
| 1. Chọn kỳ thi | Mỗi năm thi hai kỳ (tháng 7 và tháng 12), mỗi kỳ có hạn đăng ký riêng, thường mở khoảng 3 tháng trước ngày thi | Màn hình “Kỳ thi thử”: chọn đề (paper), chọn ngày giờ muốn thi (có thể thi ngay) | Giữ mô phỏng “kỳ” là tùy chọn, mặc định thi bất kỳ lúc nào |
| 2. Đăng ký | Điền thông tin cá nhân, chọn cấp độ và địa điểm, thanh toán lệ phí, đồng ý quy chế | Form ngắn: tên hiển thị, chọn cấp N5, chọn địa điểm thi giả lập, tích đồng ý quy chế; không thanh toán | Ngày thi thật chỉ nhận đăng ký trong khoảng hạn nhất định; thi thử không giới hạn |
| 3. Phiếu dự thi | Thí sinh nhận phiếu có số báo danh, phòng thi, giờ tập trung; phải mang theo cùng giấy tờ có ảnh | Sinh phiếu “Thi thử” gồm số báo danh giả lập, phòng, giờ tập trung, lịch từng phần, danh sách vật dụng; cho tải về hoặc in | Số báo danh sinh từ id lần thi, không trùng định dạng số thật |
| 4. Chuẩn bị | Mang bút chì HB hoặc mềm hơn, tẩy, giấy tờ có ảnh, đồng hồ; điện thoại phải tắt | Màn hình checklist vật dụng và nhắc lịch; kiểm tra loa hoặc tai nghe, thử âm lượng bằng một đoạn thu mẫu | Phần nghe cần thiết bị âm thanh tốt, nên kiểm tra trước giờ thi |
| 5. Ngày thi: check-in | Đến đúng giờ tập trung, kiểm tra giấy tờ, vào phòng đúng số báo danh | Màn hình đếm ngược tới giờ tập trung, “vào phòng”, xác nhận đã tắt thông báo; không cho vào sau khi đã bắt đầu phần nghe | Thi thật không cho vào muộn phần nghe và coi như vắng phần đó |
| 6. Hướng dẫn trước mỗi phần | Giám thị đọc hướng dẫn trước mỗi phần và phát đề | Màn hình hướng dẫn ngắn trước mỗi phần, nút “Bắt đầu” chỉ mở khi hết giờ hướng dẫn hoặc người thi bấm | Thời lượng hướng dẫn chưa kiểm chứng, đặt trong cấu hình |
| 7. Phần 1: Từ vựng (20 phút) | Làm trên đề giấy, tô đáp án vào phiếu trả lời | Giao diện làm bài có đồng hồ đếm ngược; chế độ “phiếu tô” cho phép chọn đáp án ở một bảng ô tròn riêng, tách khỏi câu hỏi | Bật phiếu tô là tùy chọn, vì trên màn hình nhỏ có thể bất tiện |
| 8. Nghỉ | Có giờ nghỉ giữa các phần; thí sinh quay lại ghế trước khi hết giờ nghỉ | Màn hình nghỉ đếm ngược; hết giờ nghỉ tự vào phần kế | Độ dài giờ nghỉ chưa kiểm chứng, đặt trong cấu hình |
| 9. Phần 2: Ngữ pháp và đọc hiểu (40 phút) | Được quay lại các câu trong cùng phần, nhưng không được quay lại phần trước | Cho phép đánh dấu và đổi đáp án trong phần; sau khi hết phần thì khóa, không quay lại | Bắt buộc cho chế độ đầy đủ |
| 10. Phần 3: Nghe hiểu (30 phút) | Nghe băng, đánh dấu đáp án ngay trong lúc nghe | Phát bản thu theo thứ tự, người thi chọn đáp án trong lúc nghe; không tua lại | Cách phát lặp từng dạng chưa kiểm chứng, theo Official Practice Workbook |
| 11. Kết thúc, nộp bài | Hết giờ thì thu đề và phiếu, không được mang đề ra ngoài | Hết giờ tự nộp; hiện màn hình “Đã thu bài” và không cho xem lại đề ngay | Không cho phép xem đáp án trước khi thi xong cả ba phần |
| 12. Chờ kết quả | Kết quả công bố trực tuyến khoảng hai tháng sau, giấy báo điểm gửi sau đó; ai vắng một phần thì bị tính trượt và không có điểm từng phần | Màn hình “Đang chấm” rồi công bố; thời gian chờ cấu hình, mặc định ngay lập tức | Mô phỏng chờ vài ngày thì hại trải nghiệm; để tùy chọn |
| 13. Xem kết quả | Giấy báo điểm có đậu hoặc trượt, điểm từng mục, mức A, B, C và thông tin tham khảo; người đậu được cấp chứng nhận | Màn hình kết quả dạng giấy báo điểm “Thi thử”: đậu hoặc trượt, % đúng từng mục và mức A, B, C; vắng một phần thì trượt, không hiện điểm mục | Chỉ hiển thị ước tính, ghi rõ không thay thế điểm thật |
| 14. Sau kết quả | Thí sinh tự ôn lại | Xem lại từng câu với đáp án và giải thích tiếng Việt, câu sai vào hàng ôn tập, lịch sử các lần thi và biểu đồ tiến bộ | Phần này thi thật không có, là giá trị thêm của app |

### Máy trạng thái của một lần thi

Để làm đúng luồng trên, trạng thái của lần thi phải đi theo thứ tự, và mỗi lần chuyển trạng thái cần lưu để mở lại app thì tiếp tục đúng chỗ:

`registered` → `ready` (đã check-in) → `sec1` → `break1` → `sec2` → `break2` → `sec3` → `submitted` → `scored`

- Mỗi trạng thái làm bài có mốc thời gian bắt đầu (`startedAt`). Thời gian còn lại tính từ mốc đó chứ không đếm trong bộ nhớ, để đóng tab hoặc tải lại trang không làm mất hay kéo dài giờ.
- Chế độ đầy đủ không cho tạm dừng. Nếu người thi thoát giữa chừng, đồng hồ vẫn chạy; khi quay lại hết giờ thì tự nộp phần đó. Quy tắc “vắng phần nào thì tính trượt” áp dụng như thật.
- Chế độ từng phần cho phép tạm dừng và xem đáp án ngay.

### Cập nhật cho schema ở phần sau

- Thay `status` của attempt bằng danh sách trạng thái ở trên, và thêm `candidateNo`, `room`, `voucherIssuedAt` (dữ liệu giả lập để dựng lại phiếu dự thi), `sectionStartedAt` (map phần → mốc bắt đầu), `absentSections`.
- Thêm `examMode: 'full' | 'section'` (hiện schema gọi là `mode`; nên đổi tên để không nhầm với chế độ Luyện tập).
- Blueprint thêm `breaks` (giây nghỉ giữa các phần), `instructionSeconds` (thời gian hướng dẫn trước mỗi phần), `lateEntryClosedAt` (mốc không cho vào muộn, chỉ áp cho phần nghe). Các giá trị này lấy từ cấu hình, vì chưa có nguồn chính thức.
- Thêm khóa Remote Config: `mock.result_delay_seconds` (mặc định 0), `mock.allow_pause_full` (false), `mock.answer_sheet_mode` (mặc định tắt), `mock.late_entry_blocked` (true).
- Giữ nguyên các thay đổi rules, backup, xóa tài khoản đã nêu; chỉ thêm các khóa mới vào danh sách khóa cho phép.

### Việc cần chốt trước khi làm

- Mặc định là thi ngay hay có “kỳ thi thử” theo lịch (ví dụ mỗi tháng một kỳ)? Đề xuất: thi ngay, kỳ theo lịch làm sau.
- Có làm “phiếu tô” riêng hay chỉ chọn trực tiếp trên câu hỏi? Đề xuất: làm sau, vì chi phí giao diện cao mà giá trị thấp trên điện thoại.
- Có cho in phiếu dự thi dạng PDF không? Đề xuất: có, vì tạo cảm giác thật, và ghi rõ “Thi thử” trên phiếu.
- Thời lượng hướng dẫn và giờ nghỉ giữa các phần: cần đối chiếu Official Practice Workbook hoặc thông báo của trung tâm thi tại Việt Nam.
- Có mở thi thử cho khách không đăng nhập? Đề xuất: được làm nhưng chỉ lưu trong máy, giống ghi chú F9.

Nguồn tham khảo cho luồng này: hướng dẫn thi của jlpt.jp và các trang hướng dẫn thí sinh của các đơn vị tổ chức tại nước ngoài (các mục về giấy tờ có ảnh, bút chì, tắt điện thoại, không vào muộn phần nghe, vắng phần nào thì tính trượt, công bố kết quả trực tuyến khoảng hai tháng sau). Hướng dẫn ở từng nước có thể khác; luồng ở Việt Nam cần đối chiếu với thông báo của trung tâm đầu mối tại địa phương.

## Đề xuất thiết kế schema

Nên tách dữ liệu thành bốn lớp: đặc tả đề (blueprint), kho câu hỏi (unit), đề thi (paper) và lần làm bài (attempt). Cách này cho phép đổi số câu hoặc thời gian khi JLPT đổi mà không sửa code, và dùng lại một câu hỏi trong nhiều đề. Cách đặt tên và kiểm tra theo quy ước hiện có của repo: mã `codeSchema`, `schemaVersion`, Zod ở biên, đường dẫn Firestore chỉ khai báo trong `lib/firebase/paths.ts`.

### 1. Bốn lớp dữ liệu

| Lớp | Nơi lưu | Vai trò | Ai sửa |
| --- | --- | --- | --- |
| Blueprint | content/tests/blueprint.n5.json | Phần thi, dạng câu hỏi, số câu, thời gian, điểm đậu | Chủ dự án, khi JLPT đổi |
| Unit (kho câu hỏi) | content/tests/units/\*.json | Một câu hoặc một nhóm câu dùng chung đoạn văn, tài liệu, âm thanh | Người soạn |
| Paper (đề) | content/tests/papers/\*.json | Danh sách mã unit theo từng dạng | Người soạn |
| Attempt (lần làm) | Firestore users/{uid}/mockAttempts/{id}, và localStorage khi đang làm | Đáp án, thời gian, kết quả | Ứng dụng |

### 2. Blueprint: một nguồn duy nhất cho cấu trúc đề

```ts
const mondaiType = z.enum([
  'kanji-reading', 'orthography', 'context-vocab', 'paraphrase',          // phần 1
  'grammar-form', 'sentence-order', 'text-grammar',                       // phần 2 (ngữ pháp)
  'reading-short', 'reading-mid', 'info-search',                          // phần 2 (đọc)
  'listen-task', 'listen-point', 'listen-utterance', 'listen-response',   // phần 3
]);

const blueprintSchema = z.object({
  schemaVersion: z.literal(1),
  level: z.literal('N5'),
  /** Kỳ JLPT đổi cấu trúc gần nhất; attempt cũ lưu giá trị này để biết đề theo bản nào. */
  revision: z.string(),                          // '2020-12'
  sections: z.array(z.object({
    code: codeSchema,                            // 'sec.vocab', 'sec.grammar-reading', 'sec.listening'
    title: z.string(),
    minutes: z.number().int().positive(),        // 20 / 40 / 30
    scoringGroup: codeSchema,                    // 'grp.language-reading' hoặc 'grp.listening'
    parts: z.array(z.object({
      type: mondaiType,
      count: z.number().int().positive(),        // số CÂU HỎI của dạng này (7, 5, 6, 3, ...)
    })),
  })),
  scoringGroups: z.array(z.object({
    code: codeSchema,
    maxScore: z.number().int(),                  // 120 / 60
    passMin: z.number().int(),                   // 38 / 19
  })),
  totalPass: z.number().int(),                   // 80
});
```

Số câu, thời gian và điểm đậu nằm trong dữ liệu này, không có hằng số trong component. Khi JLPT đổi thì sửa file và tăng `revision`.

### 3. Unit: câu hỏi và nhóm câu dùng chung

Một unit có thể là một câu (từ vựng, ngữ pháp) hoặc một nhóm câu dùng chung phần dẫn (đoạn văn, tài liệu, băng nghe). Blueprint đếm theo câu hỏi, không đếm theo unit.

```ts
const optionSchema = z.object({
  id: z.string(),                       // 'a' | 'b' | 'c' | 'd'
  text: z.string().optional(),
  image: z.string().optional(),         // lựa chọn là tranh (phần nghe)
  audio: z.string().optional(),         // lựa chọn là âm thanh, không in chữ (phát biểu, đáp lời)
}).refine((o) => o.text || o.image || o.audio, 'option needs text, image or audio');

const testQuestionSchema = z.object({
  code: codeSchema,                     // 'q.n5.ctx-0042'
  /** Câu dẫn. Dùng {{...}} đánh dấu phần gạch chân; {{★}} cho ô ★. */
  prompt: z.string().optional(),
  options: z.array(optionSchema).min(2).max(4),   // phần nghe có thể chỉ 3 lựa chọn
  answer: z.string(),                   // id lựa chọn đúng
  explain: z.string().min(1).max(300),  // giải thích tiếng Việt, hiện sau khi nộp
  /** Mục đã dạy mà câu này kiểm tra: 'vocab.hon', 'hira.ka', 'grammar.wa-ga', 'kanji.hi'. */
  skills: z.array(codeSchema),
  /** Chỉ cho 'text-grammar': số thứ tự chỗ trống trong đoạn văn. */
  blank: z.number().int().optional(),
  /** Chỉ cho 'sentence-order': thứ tự đúng của 4 mảnh và ô ★. */
  order: z.array(z.string()).length(4).optional(),
  starSlot: z.number().int().min(0).max(3).optional(),
});

const unitSchema = z.object({
  schemaVersion: z.literal(1),
  code: codeSchema,                           // 'unit.n5.ctx-0042'
  type: mondaiType,
  reviewed: z.boolean(),                      // true sau khi người rành tiếng Nhật rà soát
  source: z.enum(['authored', 'generated']),  // generated = sinh nháp từ thẻ từ vựng
  shared: z.object({
    passage: z.array(passageBlock).optional(),   // text, table, list (cùng kiểu khối như bài giảng)
    audio: z.object({ src: z.string(), transcriptJa: z.string(), transcriptVi: z.string() }).optional(),
    image: z.string().optional(),
  }).optional(),
  questions: z.array(testQuestionSchema).min(1).max(5),
});
```

Quy tắc kiểm tra khi build (như `curriculum.test.ts`):

- `answer` phải nằm trong `options`; không trùng id lựa chọn; mỗi `skills` phải trỏ tới mã có thật trong nội dung.
- `sentence-order`: ghép `order` đúng thứ tự phải ra câu hợp lệ; `answer` phải là mảnh ở vị trí `starSlot`.
- `text-grammar` và các dạng đọc phải có `shared.passage`; mọi dạng nghe phải có `shared.audio` hoặc audio ở từng lựa chọn.
- Unit chưa `reviewed` bị cảnh báo khi build và bị ẩn ở bản chạy thật, như `feature.real_life` hiện nay.

### 4. Paper: đề gồm những unit nào

```ts
const paperSchema = z.object({
  schemaVersion: z.literal(1),
  code: codeSchema,                   // 'paper.n5-01'
  blueprint: z.string(),              // revision, ví dụ '2020-12'
  title: z.string(),
  reviewed: z.boolean(),
  parts: z.array(z.object({ type: mondaiType, units: z.array(codeSchema) })),
});
```

Build kiểm tra: tổng số câu của mỗi dạng bằng `count` trong blueprint; unit tồn tại và đúng dạng; không dùng một unit hai lần trong cùng đề; đề chỉ `reviewed: true` khi mọi unit đã rà soát.

Bản đầu dùng đề cố định cho dễ rà soát và so sánh kết quả giữa người học. Vì unit đã tách khỏi đề, về sau có thể thêm hàm thuần `assemblePaper(blueprint, bank, seed)` để lắp đề ngẫu nhiên có hạt giống (lưu `seed` trong attempt để dựng lại đúng đề). Không cần đổi schema.

### 5. Attempt: dữ liệu lưu trên Firestore

```ts
// lib/firebase/paths.ts
mockAttempts: (uid) => `users/${uid}/mockAttempts`,
mockAttemptDoc: (uid, id) => `users/${uid}/mockAttempts/${id}`,

const attemptSchema = z.object({
  paper: codeSchema,
  blueprint: z.string(),                         // revision lúc làm
  mode: z.enum(['full', 'section']),             // cả đề hoặc chỉ một phần
  sections: z.array(codeSchema),
  status: z.enum(['in-progress', 'submitted']),
  startedAt: timestamp,
  submittedAt: timestamp.optional(),
  answers: z.record(codeSchema, z.string()),     // mã câu -> id lựa chọn; câu bỏ trống thì không có khóa
  flagged: z.array(codeSchema).optional(),       // câu đánh dấu xem lại
  spentSeconds: z.record(codeSchema, z.number().int()),   // theo phần thi
  result: z.object({
    groups: z.record(codeSchema, z.object({     // 'grp.language-reading', 'grp.listening'
      correct: z.number().int(),
      total: z.number().int(),
      grade: z.enum(['A', 'B', 'C']),
    })),
  }).optional(),
});
```

- **Tính điểm** bằng hàm thuần `lib/mock/score.ts` (nhận paper, answers, ngưỡng từ cấu hình; không đụng Firebase). `result` được lưu để xem lại lịch sử mà không phải tải lại đề.
- **Số lần ghi:** khi đang làm, trạng thái nằm trong localStorage (theo mẫu `items-outbox.ts`, bọc bằng `syncInBackground` khi ghi). Chỉ ghi Firestore khi hết mỗi phần và khi nộp, tối đa khoảng 4 lần ghi một lần thi, phù hợp mục tiêu giữ chi phí Firestore thấp.
- **Khách:** lịch sử cần đăng nhập (ghi chú F9 và F6); khách làm được nhưng kết quả chỉ nằm trong máy.
- **Rules:** thêm `match /mockAttempts/{id}` với `hasOnly` các khóa trên; cho tạo và cập nhật khi `in-progress`; sau khi `submitted` thì bất biến; giới hạn số khóa của `answers` (khoảng 100). Viết test trong `tests/rules/`.
- **Gắn với phần còn lại của app:** thêm `'mock'` vào `kind` của `sessions` (rules hiện chỉ cho `review` và `practice`) để tính chuỗi ngày và số phút; câu sai đưa mục trong `skills` về hàng ôn tập bằng `applyGrade(item, 'again')` như Luyện tập; thêm `mockAttempts` vào xuất/nhập (`lib/export/`), gộp dữ liệu khách và xóa tài khoản.

### 6. Cấu hình (Remote Config), không hard-code

| Khóa | Mặc định đề xuất | Ý nghĩa |
| --- | --- | --- |
| feature.mock\_test | false | Bật tính năng khi đã có nội dung rà soát |
| mock.minutes.\<mã phần> | lấy từ blueprint | Ghi đè thời gian một phần khi cần |
| mock.grade\_a\_min\_pct | 67 | Từ mức này trở lên là A (JLPT: trên 66%) |
| mock.grade\_b\_min\_pct | 34 | Từ mức này đến dưới ngưỡng A là B; dưới là C |
| mock.warn\_before\_end\_seconds | 60 | Cảnh báo sắp hết giờ |
| mock.listening\_gap\_seconds | 8 | Nghỉ giữa các câu nghe khi mô phỏng băng liền (đề xuất, chưa có nguồn chính thức) |
| mock.requeue\_wrong | true | Câu sai đưa vào hàng ôn tập |
| points.per\_mock\_correct | chưa chốt | Có cộng điểm không; cần xét cùng quyết định chặn cày điểm |

Mỗi khóa phải có trong `lib/config/keys.ts` và `defaults.ts`.

### 7. Quyết định cần chốt

- Đề cố định trước, lắp ngẫu nhiên sau (đề xuất) hay làm ngay kho câu hỏi và lắp theo hạt giống.
- Sinh nháp dạng 文脈規定 từ câu ví dụ của từ vựng, kèm rà soát bắt buộc (đề xuất), hay soạn tay hoàn toàn.
- Cần thêm trường `kanji` cho từ vựng để làm 表記, và danh sách kanji N5 cho 漢字読み; việc này nằm ở Phase 5.
- Số lựa chọn của phần nghe, furigana trong đoạn đọc, và cách phát âm thanh: xem Official Practice Workbook trước khi chốt giao diện.
- Có hiển thị “điểm ước tính” hay chỉ hiển thị % và mức A/B/C (đã nêu ở phần gợi ý).

## Nguồn và độ tin cậy

Trang jlpt.jp đang bảo trì khi nghiên cứu (18/12/2026) nên mình không mở được toàn văn các trang chính thức. Các thông tin gắn nhãn “chính thức” được đọc từ đoạn trích kết quả tìm kiếm của chính các trang jlpt.jp. Những mục cần đối chiếu lại khi trang hoạt động trở lại được ghi rõ ở trên.

| Nội dung | Nguồn | Mức tin cậy |
| --- | --- | --- |
| Thời gian 20/40/30 phút và việc thay đổi từ 12/2020 | [JLPT – Composition of Test Sections](https://www.jlpt.jp/e/guideline/testsections.html), [thông báo thay đổi N4/N5](https://www.jlpt.jp/e/topics/202009091599642827.html) | Cao (chính thức, đọc qua đoạn trích) |
| Mục điểm 0–120 và 0–60, điểm đậu 80, sàn 38 và 19 | [JLPT – Scoring Sections](https://www.jlpt.jp/e/guideline/results.html), [thông báo điểm đậu N4–N5](https://www.jlpt.jp/e/topics/201101311296451824.html) | Cao |
| Điểm quy đổi IRT, quy tắc đậu/trượt | [JLPT – Scaled scores (PDF)](https://www.jlpt.jp/e/about/pdf/scaledscore_e.pdf), [JLPT FAQ](https://www.jlpt.jp/e/faq/) | Cao |
| Ngưỡng mức A/B/C của thông tin tham khảo | [JLPT Guide 2011 (PDF)](https://www.jlpt.jp/e/reference/pdf/guide2011_e.pdf) | Trung bình: đoạn trích chỉ cho thấy B (34–66%) và C (dưới 34%); mức A (trên 66%) là suy ra |
| CEFR A1 cho N5 từ 80 điểm | [JLPT – CEFR reference](https://www.jlpt.jp/e/about/cefr_reference.html) | Cao |
| Không có danh sách chính thức; 100 kanji, 800 từ | [JLPT FAQ](https://www.jlpt.jp/e/faq/), [JLPT – so sánh cấp độ (PDF)](https://www.jlpt.jp/e/about/pdf/comparison01.pdf) | Cao (mốc tham chiếu cũ) |
| Mô tả N5, dạng câu hỏi, số câu hệ cũ (12/8/10/5) | [JLPT Guidebook Summary (PDF)](https://www.jlpt.jp/e/reference/pdf/guidebook_s_e.pdf), [N5 purposes of test items (PDF)](https://www.jlpt.jp/e/guideline/pdf/n5_e.pdf) | Cao với hệ cũ trước 12/2020 |
| Số câu mới từng dạng (7-5-6-3, 9-4-4-2-2-1, 7-6-5-6) | [Aaronsan](https://www.aaronsan.com/en/jlpt/n5) (trích thông báo 2020), tổng 21/22/24 đối chiếu với [Ukiyoe Japanese](https://ukiyoe-japanese.com/guides/jlpt-n5-practice-test) | Trung bình: nguồn trung gian, hai trang khớp tổng nhưng chỉ một trang có số từng dạng |
| Mô tả ngắn 14 dạng câu hỏi | [JLPT Open Catalogue](https://jlptopencatalogue.com/guide/n5), [N5 purposes of test items (PDF)](https://www.jlpt.jp/e/guideline/pdf/n5_e.pdf) | Trung bình |
| Ngày thi 2026, điểm thi tại Việt Nam | [JLPT – Overseas test sites](https://www.jlpt.jp/e/application/overseas_list.html), [Japan Foundation Hà Nội](https://hn.jpf.go.jp/category/japanese-language/japanese-language-test-jlpt-basic) | Cao |
| Ngày thi 2027 dự kiến, trả kết quả | [Nihongomachi](https://nihongomachi.com/guides/jlpt-n5-guide/), [Nihongofree](https://nihongofree.com/lich-dang-ky-thi-jlpt-thang-7-2027/) | Thấp: chưa xác nhận |
| Lệ phí 710.000 đ và thời gian đăng ký tại Việt Nam | [Ikigai JSC](https://ikigaijsc.vn/lich-thi-dang-ky-jlpt-thang-12-13461), [GF Edu](https://gf.edu.vn/jlpt-du-hoc-nhat-ban/) | Thấp: chưa kiểm chứng với đơn vị tổ chức, các nguồn còn lệch nhau |

Các trang có số liệu khác (105 phút, khoảng 97 câu; hoặc 75–90 câu) đều mâu thuẫn với thông báo của JLPT từ 12/2020 nên không được dùng.
