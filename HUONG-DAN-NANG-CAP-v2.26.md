# 5 A.M Pickleball Team v2.26 — Giao diện chung cho Team

## Xem trước khi đăng nhập
Mở địa chỉ gốc của site Netlify, bỏ phần sau dấu # nếu muốn xem trang công khai. Bất kỳ ai có đường dẫn đều xem được các thông tin sau.

- Lịch hoạt động, gồm tên, ngày, buổi, thời gian và địa điểm đã nhập. Kèo đã hẹn có thể hiện ngày và buổi.
- Kết quả thi đấu có tên hiển thị của người chơi hoặc đội và tỷ số, gồm kết quả thách đấu.
- Bảng xếp hạng nam/nữ với tên hiển thị, điểm đơn/đôi, số trận, tỷ lệ thắng và phong độ. Có thể chuyển chế độ gồm khách mời.

Các mục Thông báo, Phân tích, Thành viên, Thu/Chi và Hỏi/Đáp yêu cầu đăng nhập. Không ghi số điện thoại, mật khẩu hay thông tin riêng tư vào tên hiển thị, tiêu đề sự kiện hoặc địa điểm công khai. Trước khi triển khai, kiểm tra dữ liệu cũ trong các trường này vì bản cập nhật áp dụng cả cho lịch sử thi đấu.

## Sau khi đăng nhập
Bấm **Đăng nhập thành viên**, dùng tài khoản do Admin cấp và đổi mật khẩu tạm nếu cần. Giao diện chính dùng lại cùng 10 tab của Team như bản trước khi tách cổng thành viên.

- Xem Tổng quan, Thông báo, Mini Game, Giải đấu, Tập luyện, Thách đấu, Phân tích, Thành viên, Thu/Chi và Hỏi/Đáp. Thành viên xem được sổ thu chi chung, bao gồm nội dung, tên liên quan và số tiền trong giao dịch. Hãy rà lại các ghi chú nội bộ trước khi triển khai.
- Mở sự kiện sắp diễn ra trong Mini Game, Giải đấu hoặc Tập luyện. Khi mở đăng ký chung, bấm đăng ký, vào hàng chờ hoặc hủy cho tài khoản đang đăng nhập. Nếu đã có chỗ thì không cần giữ chỗ lần nữa.
- Vào **Thách đấu → Đăng ký thách đấu** để gửi yêu cầu cho mình. Việc ráp cặp và tạo kèo do Chủ kèo hoặc Admin thực hiện.
- Bấm **Tên thành viên · Cá nhân** để xem đăng ký, lịch sử riêng và đổi mật khẩu. Bấm **Về Team** để quay lại giao diện chung.
- Link đăng nhập chung #member22 mở giao diện Team. Link #join22=… vẫn vào đúng hoạt động sau đăng nhập. Link phản hồi riêng #rsvp21=… giữ nguyên chức năng.
- Hồ sơ sức khỏe nội bộ, thông tin đăng nhập, danh sách chờ riêng của người khác và các yêu cầu ghép cặp chưa công bố không thuộc dữ liệu chung. Quản lý tài khoản, chốt đội hình, nhập tỷ số, sửa quỹ và sao lưu vẫn do tài khoản có quyền tương ứng thực hiện.

## Cập nhật GitHub và Netlify
1. Sao lưu toàn bộ dữ liệu trên site hiện tại, giữ commit trước nâng cấp và kiểm tra nội dung được phép công khai nêu trên.
2. Giải nén 5AM-v2.26.zip, cập nhật các file ở thư mục gốc repository GitHub đang liên kết với site cũ. Giữ tùy chỉnh riêng nếu có. Cần cả public, netlify/functions và netlify/lib. Bản này bổ sung API công khai và cập nhật API thành viên nên thay mỗi index.html sẽ thiếu dữ liệu.
3. Giữ nguyên site, đường dẫn, biến môi trường, kho Netlify Blobs. Không cần restore hoặc tạo lại tài khoản. Không tải HTML demo vào public.
4. Commit và chờ Netlify triển khai. Mở cửa sổ riêng tư, vào URL gốc. Kiểm tra tên hiển thị và địa điểm công khai, kết quả và BXH. Kiểm tra không đọc được sổ quỹ trước đăng nhập.
5. Dùng một tài khoản thử, xem cả 10 tab và đối chiếu BXH với tài khoản quản trị. Kiểm tra đăng ký và hủy ở một hoạt động thử. Đăng xuất và thử lại bằng tài khoản quản lý.
6. Nếu cần quay lại chế độ không công khai, triển khai lại cả gói v2.25 từ commit cũ để gỡ luôn API công khai. Thay giao diện đơn lẻ không gỡ API.

## Xem thử tại máy
Tải 5AM-v2.26-demo.html, mở file trực tiếp bằng trình duyệt. Bản thử dùng tên và dữ liệu minh họa. Bấm Vào thử tài khoản Minh Anh để xem 10 tab, thử đăng ký trong Tập luyện, mở Cá nhân và Về Team. Tải lại file để đặt lại dữ liệu mô phỏng. Không quản trị, không thay mật khẩu hoặc đồng bộ với site thật.
