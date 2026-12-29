# 5 A.M Pickleball v2.20 — Điều hành nhanh, tìm kiếm thuận tiện
**Ngày phát hành:** 29/12/2026

## 1. Những tính năng mới
### Lịch hoạt động 7 ngày
- Tab Tổng quan, ngay sau thông báo: hiện các Mini game, Giải đấu và buổi tập có lịch từ hôm nay đến hết 6 ngày tiếp theo (giờ Việt Nam), đang/sắp diễn ra. Không đưa vào các hoạt động đã kết thúc, bản ghi chỉ điểm danh hoặc thách đấu.
- Bấm vào một hoạt động để mở chi tiết. Nếu nhiều mục, có thể xem tất cả.
- **Sao chép lịch** tạo đoạn văn bản để anh tự gửi vào nhóm Zalo hoặc ứng dụng nhắn tin. App không tự động gửi tin.
- **Tải lịch (.ics)** tạo tệp để nhập vào ứng dụng lịch (Google Calendar, Outlook, Apple Calendar…). Giờ xác định được xuất dưới dạng UTC tương ứng giờ Việt Nam; nếu chưa nhập giờ bắt đầu thì xuất dưới dạng sự kiện cả ngày. Không tự giả định giờ kết thúc. Chỉ gồm tên hoạt động, ngày/giờ, loại và sân nếu có; không kèm danh sách người chơi.
- Tệp .ics là bản chụp lịch lúc tải, không tự đồng bộ các thay đổi sau đó. Khi nhập lại tệp vào lịch, kiểm tra trùng sự kiện tùy phần mềm lịch.

### Việc cần xử lý
- Quản trị thấy toàn bộ các hoạt động; chủ kèo chỉ thấy hoạt động do mình tạo/sở hữu. Thành viên xem và thủ quỹ không có bảng việc điều hành này.
- Nhóm **Trận cần kết quả** đếm những trận đang hoạt động trong sự kiện đang diễn ra mà chưa đủ kết quả theo quy tắc của v2.19; bỏ qua trận không còn hiệu lực và sự kiện đã khóa.
- **Đã qua ngày dự kiến**: các sự kiện sắp/đang diễn ra có ngày nhỏ hơn hôm nay, chưa khóa.
- **Đã kết thúc, chưa chốt**: kết quả đã kết thúc nhưng chưa khóa; cần quản trị/chủ kèo kiểm tra rồi chốt. Chưa khóa không đồng nghĩa kết quả sai.
- **Chưa tạo trận**: sự kiện đang diễn ra, chưa có trận đang hoạt động.
- Bấm từng nhóm để hiện danh sách và mở hoạt động cần xử lý. Danh sách có thể dài, dùng “Xem thêm”. Một hoạt động có thể xuất hiện ở nhiều nhóm. Bảng này chỉ đọc và điều hướng, không tự chấm, sửa hay chốt dữ liệu.

### Tìm nhanh hoạt động
- Tại Mini Game, Giải đấu, Tập luyện: tìm theo tên, tên người chơi/alias, tên đội, địa điểm hoặc thể thức (gõ có dấu hoặc không dấu).
- Lọc theo tháng, trạng thái, kể cả “Kết thúc, chưa chốt”; sắp xếp mới nhất/cũ nhất/chưa kết thúc trước.
- Chủ kèo có thêm lựa chọn chỉ xem hoạt động của mình. Việc lọc không thay đổi quyền sửa.
- Mỗi lần hiển thị tối đa 12 kết quả, dùng “Xem thêm” để mở thêm. Xóa bộ lọc để thấy danh sách mặc định. Phần thống kê chuyên cần của Tập luyện được đặt sau danh sách, có nút đi tắt ở đầu trang.

### Thành viên
- Tìm theo tên, tên cũ (nếu đã lưu alias) hoặc team khách mời; tìm kiếm Việt ngữ không phân biệt dấu và hoa/thường.
- Lọc tất cả, thành viên hoạt động, tạm nghỉ, khách mời; thấy số kết quả đang khớp. Giữ các lựa chọn sắp xếp trình đôi, số trận, tỷ lệ thắng và tên.
- Thành viên tạm nghỉ có nhãn rõ, không chiếm số hạng của người đang hoạt động trong thẻ thành viên; vẫn giữ điểm và lịch sử thi đấu cũ.
- Các đầu vào mới rộng, dễ chạm trên điện thoại; danh sách hoạt động và thẻ thành viên hỗ trợ mở bằng Enter/Space khi dùng bàn phím.

## 2. Nâng cấp trên GitHub và Netlify cũ
**Giữ nguyên repo, site, địa chỉ app, kho Blobs và mật khẩu hiện tại.**
1. Hãy yêu cầu mọi người lưu xong, đóng tab cũ và tạm ngừng nhập liệu. Chọn thời điểm ít người sử dụng.
2. Nếu đang chạy v2.19: quản trị vào Tổng quan → Tải bản sao lưu toàn hệ thống. Kiểm tra file đã tải và lưu bên ngoài Netlify.
3. Nếu vẫn đang dùng v2.18: đọc và thực hiện phần sao lưu trong hướng dẫn v2.19 kèm theo, đặc biệt sao lưu riêng Thu/Chi và phương án sân; có thể tải các bản ghi state, fund, court trong kho p5am và ảnh trong p5am-img từ giao diện Blobs của site. Không cần triển khai v2.19 trung gian nếu đã thực hiện sao lưu và thử bản v2.20. Nếu chưa quen thao tác, thử môi trường riêng bằng dữ liệu giả trước.
4. Giải nén gói v2.20. Đưa toàn bộ nội dung bên trong vào đúng repo GitHub cũ, giữ nguyên cấu trúc public/, netlify/functions/, netlify/lib/, package.json, package-lock.json, netlify.toml. Không thay riêng index.html. Không upload file sao lưu dữ liệu hoặc mật khẩu lên GitHub.
5. Commit & push vào đúng nhánh đang dùng để deploy. Netlify giữ publish=public, functions=netlify/functions, Node 22, thư viện @netlify/blobs 10.7.13.
6. Giữ nguyên ADMIN_PASSWORD, TREASURER_PASSWORD, HOST_PASSWORD (đặc biệt thứ tự danh sách chủ kèo). Không xóa kho p5am hoặc p5am-img, không xóa site.
7. Đợi triển khai thành công, tải lại trình duyệt (Ctrl+F5 nếu cần). Cuối trang phải hiện **v2.20**. Kiểm tra lại tất cả thành viên, lịch sử, quỹ, ảnh và đăng nhập.
8. Nếu dữ liệu trên site cũ hiển thị đủ, **không nhập lại JSON**. Xuất bản sao lưu toàn hệ thống mới để lưu ngoài Netlify.

Không có chuyển đổi schema. Máy chủ v2.20 chấp nhận header v2.19 và v2.20 cho thao tác state/quỹ (tương thích cơ chế lưu an toàn); v2.18 và cũ hơn vẫn bị từ chối HTTP 426. Khuyến nghị tất cả người dùng nâng lên v2.20. Định dạng sao lưu đầy đủ vẫn mang mã 5am-full-2.19 vì giữ cấu trúc tương thích; bản sao lưu v2.19 vẫn đọc được.

## 3. Kiểm tra trước khi dùng chính thức
- Kiểm tra lịch tại Tổng quan (cả ngày hôm nay và hoạt động ngày tiếp theo, giờ Việt Nam; lịch hết hạn không xuất hiện).
- Tải một tệp .ics, mở xem lịch trên ứng dụng lịch ở máy thử. Kiểm tra giờ đúng trước khi nhập vào lịch thật.
- Đăng nhập quản trị, mở một nhóm việc cần xử lý, xem đúng hoạt động. Đăng nhập chủ kèo thử: chỉ các hoạt động thuộc quyền sở hữu của tài khoản đó xuất hiện; ghi dữ liệu vẫn theo quyền v2.19.
- Tìm tên có/không dấu, lọc tháng/trạng thái và bỏ bộ lọc. Kiểm tra nhiều hơn 12 hoạt động, không thiếu dữ liệu.
- Kiểm tra thẻ thành viên đang hoạt động, khách mời, tạm nghỉ. Điểm trình và lịch sử cũ không bị ghi lại bởi bộ lọc.
- Thử giao diện trên màn hình điện thoại và máy tính, kiểm tra nút sao chép lịch, tệp .ics và các nhánh điều hướng. Kiểm tra thao tác cũ về chấm điểm, phân quyền, quỹ, sao lưu và 2 thiết bị đồng thời theo hướng dẫn v2.19.
- Hai site khác nhau không tự chia sẻ kho dữ liệu. Không thử ghi dữ liệu giả trên Deploy Preview cùng site sản xuất vì kho site-wide có thể được dùng chung.

## 4. Phạm vi kiểm thử và giới hạn
- 29/29 kiểm thử tự động đạt. Giữ toàn bộ 22 kiểm thử v2.19, thêm 7 kiểm thử cho tương thích API, lịch 7 ngày, định dạng lịch ICS, tìm/lọc, phân quyền bảng việc, trạng thái thành viên và phân trang. Kiểm tra cú pháp JS và API.
- Dữ liệu test là dữ liệu mô phỏng; chưa kiểm thử thực tế trên Netlify, máy điện thoại thật hoặc nhập .ics vào các ứng dụng lịch bên ngoài. Chưa deploy production.
- Không thay đổi nguyên tắc chấm trình, công nợ, sao lưu và khôi phục của v2.19; vẫn áp dụng các giới hạn/khuyến cáo trong hướng dẫn v2.19, đặc biệt khôi phục liên kho không nguyên tử và sao lưu ngoài Netlify thủ công.
- Bản v2.20 độc lập, vẫn giữ ZIP v2.19 và v2.18 để đối chiếu. Không chuyển đổi dữ liệu ngầm; không sửa trực tiếp dữ liệu đang hoạt động. Nếu phải quay lại v2.19, dừng thao tác ghi và sao lưu trước, rồi kiểm tra mọi dữ liệu; không khôi phục tùy tiện vào site thật.
