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
