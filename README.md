# Ôn thi Marketing

Web ôn thi final Principles of Marketing (Ch 8, 10, 12, 14, 15): lý thuyết, 584 câu MCQ, 13 case study, 160 thuật ngữ và thi thử. Tiến độ được lưu ngay trên trình duyệt của người dùng (localStorage), không cần máy chủ. Nút ở góc trên bên phải đổi toàn bộ web giữa tiếng Việt và tiếng Anh.

## Chạy trên máy

Mở Terminal trong thư mục này, chạy `python3 -m http.server 8000`, rồi vào http://localhost:8000. Mở thẳng `index.html` thì phần câu hỏi sẽ không tải được.

## Sửa nội dung

- `content/`: câu hỏi, case, lý thuyết, thuật ngữ. Câu MCQ mới thêm vào cuối file để không lệch tiến độ đã lưu.
- `content/en/`: bản tiếng Anh, mỗi dòng ứng với một câu, một thuật ngữ hoặc một đoạn lý thuyết theo đúng thứ tự. Sửa bản tiếng Việt mà quên bản này thì bước build sẽ báo lỗi.
- `web/`: giao diện và code. Chữ giao diện viết dạng `⟦tiếng Việt|English⟧`.
- Chạy `python3 build/build.py` để tạo lại `index.html`, `mcq.json`, `cases.json`, `terms.json`.

Câu hỏi và bài mẫu được soạn để luyện tập, không phải đề thi thật.
