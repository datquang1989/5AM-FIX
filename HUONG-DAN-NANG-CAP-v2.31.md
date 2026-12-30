# 5 A.M Pickleball Team v2.31

**30/12/2026 · Lịch thi đấu cá nhân trên điện thoại**

## Xem thử

Tải và mở **5AM-v2.31-demo.html** bằng trình duyệt. Chọn **Xem lịch 5 vòng**, sau đó chọn **Cúp 5 A.M** trong danh sách sự kiện. Đồng hồ mô phỏng bắt đầu lúc 07:53 theo giờ Việt Nam khi mở file. Tải lại trang để bắt đầu lại. Tên thành viên, tỷ số và lịch đều là dữ liệu minh họa.

Minh Anh và Bảo Ngọc đã thi đấu hai trận ở sân 1 và 3. Trận thứ ba bắt đầu lúc 08:00 trên sân 2, gặp Hải Nam và Quang Huy. Khoảng nghỉ từ 07:50 đến 08:00 dài 10 phút. Lúc 07:53, đồng hồ còn 7 phút. Hai vòng sau lần lượt diễn ra trên sân 1 và 2.

## Dùng trên site

1. Đăng nhập tài khoản thành viên. Chọn **Tên thành viên · Cá nhân → Lịch thi đấu**. Từ **Của tôi** cũng có thể bấm **Xem lịch theo sân**.
2. Xem thẻ đầu trang để biết sân, giờ, vòng, đồng đội, đối thủ và trận tiếp theo. Chạm tên giải để mở thông tin sự kiện. Nếu tham gia nhiều giải, chọn tên giải để lọc cả thẻ đầu trang và danh sách bên dưới.
3. Trên điện thoại, trong màn hình Lịch thi đấu, chạm **Menu** để mở 10 tab Team, 7 mục cá nhân và nút đăng xuất. Chạm lần nữa để thu gọn. **Về Team** vẫn hiện ngay trên thanh đầu trang.
4. Sau khi Chủ kèo chuyển giờ, sân, đội hình hoặc nhập tỷ số, bấm **Tải lại** để nhận dữ liệu mới. Bộ lọc được giữ nếu sự kiện vẫn còn trong danh sách.

## Cách đọc lịch

- Đồng hồ dựa trên giờ Việt Nam và đồng hồ của thiết bị. Khi đến giờ một trận, app đánh dấu **Đến giờ** theo lịch và chuyển đếm ngược sang trận tiếp theo nếu có. Nếu hết khung giờ nhưng chưa có tỷ số, app ghi **Chờ kết quả**. App không tự kết luận thắng thua hay tự ghi nhận đã thi đấu.
- **Nghỉ** là số phút giữa giờ kết thúc dự kiến của trận trước và giờ bắt đầu của trận sau trong cùng sự kiện. Hai trận nối tiếp không có thời gian nghỉ được ghi **Đánh liền trận**. Khi đổi sân, app ghi cả sân cũ và sân mới.
- Nếu lịch hai trận giao nhau, app hiện cảnh báo trùng giờ kể cả khi đang lọc một giải. Hãy đối chiếu với Chủ kèo. Các cảnh báo chỉ hiện trong app, không gửi thông báo nền hay tin nhắn.
- Đồng hồ chạy trên lịch đã tải. Nó không tự lấy giờ thực tế, tỷ số hay thay đổi mới từ ban tổ chức. Nhãn **Dự kiến** áp dụng cho lịch chưa khóa hoặc còn dùng giờ mặc định. Trận chưa được xếp giờ và sân sẽ không có đếm ngược.

## Nâng cấp trên GitHub và Netlify hiện có

1. Sao lưu dữ liệu từ Admin và giữ commit đang chạy. Kiểm tra các tùy chỉnh riêng trước khi cập nhật.
2. Giải nén **5AM-v2.31.zip**. Cập nhật nội dung vào thư mục gốc của repository và nhánh đang liên kết với site cũ. File **5AM-v2.31-demo.html** chỉ dùng để thử trên máy, không đưa vào thư mục public.
3. Nếu đang chạy đúng v2.30, thay đổi chức năng nằm trong **public/index.html**. Gói đầy đủ kèm phiên bản package, tài liệu và bài kiểm tra mới. Không thay đổi Netlify Functions hay cấu trúc dữ liệu so với v2.30. Nếu kiểm tra cục bộ, dùng Node.js 22, chạy `npm ci` rồi `npm test`.
4. Giữ nguyên site, tên miền, biến môi trường và kho Netlify Blobs hiện tại. Không cần nhập lại dữ liệu hay cấp lại tài khoản. Khi Netlify triển khai xong, tải lại trang và kiểm tra v2.31.
5. Kiểm tra với thành viên đã được xếp sân. Mở Menu, xem lịch và bấm Tải lại sau khi Chủ kèo cập nhật. Nếu cần quay lại bản cũ, triển khai lại commit trước. Việc quay lại mã cũ không hoàn tác dữ liệu đã ghi.
