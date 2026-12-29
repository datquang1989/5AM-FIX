# 5AM v2.21.1 — Thử chức năng đăng ký ngay trong file HTML

## Mở thử không cần Netlify
1. Tải file HTML độc lập rồi mở bằng Chrome/Edge trên máy tính (địa chỉ bắt đầu bằng file://). Hoặc giải nén gói ZIP và mở public/index.html.
2. Cuối trang hiển thị v2.21.1. Đầu trang có nhãn vàng “Chế độ cục bộ · mô phỏng đăng ký”.
3. Vào Tập luyện, tạo buổi tập Chỉ điểm danh, chọn ngày hôm nay hoặc tương lai, tick Lên lịch trước. Mở chi tiết buổi tập ở trạng thái Sắp diễn ra. Anh có thể dùng một buổi đã tạo nếu còn ngày và chưa bắt đầu.
4. Ngay giữa thẻ Thông tin sự kiện và Điểm danh thực tế, có thẻ Đăng ký tham gia, nhãn “MÔ PHỎNG CỤC BỘ”. Bấm “Mở đăng ký mô phỏng”.
5. Nhập số chỗ, ví dụ 2, tick Mở nhận đăng ký, bấm Lưu cài đặt.
6. Chọn lần lượt 3 người trong danh sách thành viên. Mỗi người có thể bấm “Mô phỏng người nhận lời mời” để mở màn hình người nhận, thử bấm Đăng ký tham gia / Không tham gia, rồi đóng. Hoặc dùng Ghi đăng ký thay.
7. Hai người đầu tiên có chỗ, người thứ ba chờ #1. Bấm Hủy chỗ ở một người đã có chỗ; kết quả mô phỏng sẽ đẩy người chờ đầu lên chỗ.
8. Nút Xem như người nhận mở lại màn hình phản hồi thử. Nút Thu hồi lời mời thử vô hiệu hóa quyền phản hồi giả lập, không hủy chỗ đã ghi.
9. Khi đến ngày tập, có thể bấm Bắt đầu buổi tập, thử nút Điểm danh thử ngay tại danh sách đăng ký. Điểm danh thử không ghi vào danh sách có mặt thật. Khi bắt đầu, việc nhận đăng ký mô phỏng đóng lại.
10. Muốn làm lại, bấm Xóa dữ liệu thử của hoạt động. Các hoạt động khác và dữ liệu thực tế không bị xóa.

## Phân biệt mô phỏng và chạy thật
- Mô phỏng chỉ dành cho mở file HTML trực tiếp (file://). Trên HTTP/HTTPS, đăng ký thực vẫn cần máy chủ Netlify và quyền quản trị/chủ kèo; không tự chuyển sang mô phỏng nếu máy chủ lỗi.
- Không tạo link thật, không gửi tin nhắn Zalo, không đồng bộ sang người khác, không kết nối API đăng ký. Các thao tác đăng ký và điểm danh thử lưu trong một khóa dữ liệu mô phỏng riêng của trình duyệt; không đưa vào dữ liệu hoạt động, điểm danh, API, hay bản sao lưu thật.
- Nếu trình duyệt chặn localStorage, mô phỏng vẫn dùng bộ nhớ của phiên hiện tại; tải lại có thể làm mất. Trình duyệt có thể lưu file:// theo đường dẫn, vì vậy khi mở file mới, lịch AAA ở file cũ có thể không xuất hiện. Muốn giữ dữ liệu cục bộ cũ, sao lưu trước; có thể thay file index.html ở đúng thư mục cũ sau khi giữ một bản riêng, rồi kiểm tra. Không nhập bản sao lưu cục bộ vào site sản xuất chỉ để thử.
- Không dùng mô phỏng để kiểm tra an toàn ghi đồng thời nhiều máy hoặc tính xác thực của link; bản đó cần thử trên site Netlify riêng bằng dữ liệu giả.
- Phiên bản server/protocol vẫn là 2.21, cơ chế đăng ký trực tuyến được giữ nguyên. Nếu anh muốn deploy bản vá, giải nén gói ZIP và cập nhật toàn bộ vào đúng repo/site cũ, giữ nguyên kho và biến môi trường, sao lưu trước.
- 47/47 kiểm thử tự động đạt (42 đã có từ bản v2.21, 5 mới tập trung mô phỏng). Kiểm tra bằng logic frontend thật trong VM với DOM giả lập, backend giả lập và SDK. Chưa chạy trực tiếp trên Chrome/Edge máy anh, chưa thử Netlify thật, không triển khai dữ liệu đang dùng.
