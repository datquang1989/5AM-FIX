# 5 A.M Pickleball Team v2.25 — Trang thành viên

## Điểm thay đổi
Sau khi đăng nhập ở mục Đăng nhập thành viên, app mở Tổng quan trên trang riêng. Bản cũ dùng hộp thoại rộng tối đa 360 px trên màn hình đăng nhập. Bản mới dùng toàn bộ vùng nội dung, hiển thị hai cột trên màn hình rộng và một cột trên điện thoại.

- **Tổng quan** hiển thị số hoạt động có chỗ, đang chờ, tổng số lịch sắp tới, ba hoạt động sắp diễn ra và tối đa bốn hoạt động gần đây. Bấm vào từng số để lọc lịch. Số liệu dựa trên lịch hoạt động mà máy chủ trả về, tối đa 60 sự kiện sắp tới. Kèo thách đấu xem riêng.
- **Lịch Team** cho phép xem tất cả, có chỗ, đang chờ hoặc lọc theo Tập luyện, Mini Game, Giải đấu. Chọn Đăng ký tham gia khi đang mở. Khi hết chỗ, có thể vào danh sách chờ. Nếu đã có chỗ, không cần bấm thêm để giữ đăng ký. Nếu muốn rút, bấm Hủy đăng ký khi sự kiện vẫn mở. Trạng thái đội hình đã chốt được ưu tiên khi hiển thị. Có chỗ chưa có nghĩa là đã điểm danh.
- **Thách đấu** cho phép tự đăng ký, xem trạng thái và đội hình đã được ráp. Quyền tạo kèo chính thức vẫn thuộc Admin hoặc Chủ kèo.
- **Lịch sử** hiển thị tối đa 30 hoạt động gần nhất có tên thành viên, bao gồm hoạt động đang diễn ra. Có mặt là đã được điểm danh trong danh sách điểm danh thực tế.
- **Cá nhân** hiển thị mã đăng nhập và chức năng đổi mật khẩu. Nút Đăng xuất ở đầu trang. Thành viên không được cấp quyền vào trang quản trị.

## Mở từ Zalo
- Link thành viên chung có đuôi #member22 đưa đến Tổng quan sau đăng nhập. Admin có thể sao chép tại Tài khoản thành viên → Link đăng nhập chung.
- Link mời chung có đuôi #join22=… đưa đến sự kiện tương ứng, kèm thanh điều hướng. Chọn Tổng quan hoặc Xem tất cả lịch để chuyển trang. Nếu thành viên đã đăng ký thì không cần đăng ký lại.
- Link mời cá nhân theo cơ chế cũ #rsvp21=… vẫn là màn hình phản hồi riêng. Mở link thành viên để vào trang cá nhân.
- Bấm Tải lại để xem thay đổi mới. Khi tải lại bằng trình duyệt ở đường dẫn thành viên, app kiểm tra phiên, mở lại mục đang xem hoặc yêu cầu đăng nhập lại.

## Triển khai trên GitHub và Netlify cũ
1. Lưu bản sao dữ liệu và giữ commit cũ. Nếu đang chạy đúng v2.24.1 chưa tùy chỉnh, có thể chỉ thay public/index.html từ gói ZIP. Mã xử lý trên máy chủ giữ nguyên. Có thể dùng toàn bộ gói để đồng bộ hướng dẫn và kiểm thử.
2. Giữ nguyên repository, tên site, biến môi trường và Netlify Blobs. Không đưa file HTML xem thử vào public. Không cần khôi phục dữ liệu hay cấp tài khoản mới để cập nhật giao diện.
3. Sau khi deploy, tải lại trang, kiểm tra v2.25. Thử bằng một tài khoản thành viên trong cửa sổ riêng tư. Đăng nhập thông thường phải ra Tổng quan. Mở một link mời chung, kiểm tra đúng sự kiện, lịch sử, trạng thái có chỗ và khả năng chuyển lại Tổng quan.
4. Nếu vẫn thấy ô nổi cũ, kiểm tra đúng file public/index.html đã lên site, kiểm tra phiên bản ở màn hình đăng nhập, sau đó thử tải lại trang bằng Ctrl + F5.

## Xem thử trên máy
Tải 5AM-v2.25-thanh-vien.html và mở trực tiếp trên máy bằng trình duyệt. File này có sẵn một tài khoản minh họa và lịch giả, chỉ dùng trong bộ nhớ, không kết nối API thật. Có thể thử các mục và đăng ký. Tải lại trang để đặt lại dữ liệu. Không nhập tài khoản hoặc mật khẩu thật.

## Kiểm thử
74 bài kiểm thử tự động đạt với dữ liệu kiểm thử và kho dữ liệu mô phỏng. Đã kiểm tra riêng mã giao diện của bản xem thử bằng môi trường mô phỏng DOM. Chưa xác nhận bố cục bằng trình duyệt thật hoặc triển khai trên site của Team.
