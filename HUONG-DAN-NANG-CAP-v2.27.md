# 5 A.M Pickleball Team v2.27

## Dùng thử trước khi cập nhật

Tải **5AM-v2.27-demo.html** và mở bằng trình duyệt trên máy. Bấm **Vào thử tài khoản Minh Anh**, đăng ký Mini Game giao lưu ở Tổng quan, rồi bấm **Thử quản lý** để xem chính lượt đăng ký vừa ghi. Hoặc chọn **Thử quản lý Mini Game** ngay từ đầu. Hai nút chuyển vai trò chỉ có trong demo. Tải lại trang sẽ đặt lại dữ liệu minh họa.

## Từ mở đăng ký đến lập lịch Mini Game

1. Admin hoặc Chủ kèo vào **Mini Game → + Mở đăng ký Mini Game**. Chọn ngày, giờ, sân, thể thức và số chỗ. Giữ dấu tích **Mở đăng ký chung cho thành viên có tài khoản**, rồi bấm **Tạo Mini Game và mở đăng ký**.
2. Thành viên đăng nhập bằng tài khoản cá nhân. Mục **Hoạt động đang mở đăng ký** nằm ở đầu Tổng quan, gồm Mini Game, Tập luyện và Giải đấu nhận đăng ký chung. Bấm **Đăng ký tham gia** hoặc **Vào danh sách chờ**. Kiểm tra nhãn **Có chỗ** hoặc số thứ tự chờ. Có thể hủy tại đây khi hoạt động còn mở. Bấm tên để xem chi tiết. Nếu chưa thấy sự kiện, bấm **Tải lại** và kiểm tra ngày tổ chức, trạng thái, cấu hình đăng ký chung.
3. Người tổ chức mở Mini Game đã tạo. Bấm **Mở quản lý đăng ký** nếu chưa thấy danh sách, rồi **Đóng đăng ký để bổ sung**. Sau bước này, thành viên và người nhận link riêng không thể tự đăng ký hoặc hủy. Danh sách đã ghi được giữ lại. Nếu cần nhận thêm lượt tự đăng ký trước khi chốt, bật **Mở nhận đăng ký** và **Cho phép thành viên tự đăng ký khi mở**, rồi **Lưu cài đặt**.
4. Trong **Bổ sung người chơi**, chọn một thành viên hoặc khách đã có hồ sơ và bấm **Thêm vào danh sách**. Có thể thêm cả người chưa được cấp tài khoản. Nếu là người mới, chọn **+ Thêm khách mới**, nhập tên hiển thị, giới tính, trình dự kiến và CLB nếu có. Bấm **Lưu khách và thêm vào danh sách**. Kiểm tra trạng thái của từng người vừa thêm.
5. Bấm **Lập danh sách thi đấu**. App nạp người đang hoạt động có trạng thái **Có chỗ**. Kiểm tra giới tính theo thể thức, số người, cặp, sân và lịch trước khi lưu. Khi đã lưu đội hình cho Mini Game đăng ký trước, không thể mở lại đăng ký. Đăng ký không tự động tính điểm danh.

## Quyền và thứ tự chờ

- Admin quản lý các hoạt động. Chủ kèo chỉ bổ sung người vào Mini Game và Giải đấu do tài khoản Chủ kèo đó tạo. Tập luyện do Admin quản lý. Quy trình lập lịch tự nạp người ở bước 5 áp dụng cho Mini Game tạo bằng nút mở đăng ký trước.
- Khi chưa bắt đầu, chưa quá ngày, chưa khóa và chưa chốt đội hình, người quản lý có thể bổ sung hoặc hủy chỗ, kể cả khi đã đóng đăng ký cho thành viên. Nếu đang có thay đổi từ máy khác, bấm **Tải lại** để đối chiếu trước khi ghi tiếp.
- Mọi người dùng chung một hàng chờ. Ví dụ có 12 chỗ, 10 thành viên đã đăng ký, người tổ chức thêm 1 thành viên và 2 khách thì khách cuối xếp chờ số 1. Khi một suất được hủy, người chờ đầu tiên lên có chỗ. Muốn tăng số chỗ, chỉnh **Số chỗ** và bấm **Lưu cài đặt**. Kiểm tra sức chứa của sân trước khi tăng.
- Khách mới có hồ sơ khách mời dùng lại được trong Team, không có tài khoản đăng nhập. Hủy chỗ không xóa hồ sơ. Tên trùng tên hoặc bí danh đã lưu sẽ bị từ chối. Nếu là hai người khác nhau, dùng tên phân biệt. Tên và trình có thể xuất hiện công khai trên bảng xếp hạng, kể cả khi khách đang chờ. Nên dùng biệt danh phù hợp, tránh nhập thông tin liên hệ vào tên.

## Cập nhật trên GitHub và Netlify hiện có

1. Xuất bản sao lưu đầy đủ từ tài khoản quản trị và ghi lại phiên bản GitHub hiện tại trước khi cập nhật. Nếu đang dùng bản trước v2.26, đọc thêm HUONG-DAN-NANG-CAP-v2.26.md về lịch, kết quả, bảng xếp hạng công khai và quyền xem sổ quỹ.
2. Giải nén **5AM-v2.27.zip**. Đưa nội dung ở cấp gốc vào đúng repository và nhánh đang triển khai. Đối chiếu các tùy chỉnh riêng. Cập nhật cả public, netlify/functions, netlify/lib, package.json, package-lock.json và netlify.toml. Bản này có tệp mới netlify/lib/guests27.mjs. Không đưa bản demo vào public.
3. Giữ nguyên site, biến môi trường, kho Netlify Blobs và liên kết GitHub. Không cần nhập lại dữ liệu hay cấp lại tài khoản. Commit, chờ Netlify triển khai thành công và tải lại trang. Kiểm tra chân trang hiển thị v2.27.
4. Thử một Mini Game với hồ sơ có sẵn, xác nhận đăng ký từ tài khoản thành viên rồi đóng và bổ sung bằng Chủ kèo. Thử tạo hồ sơ khách giả trong demo để tránh lưu hồ sơ thử lên site thật. Nếu cần quay lại, triển khai lại toàn bộ phiên bản trước. Quay lại mã nguồn không tự hoàn tác dữ liệu đã ghi.
