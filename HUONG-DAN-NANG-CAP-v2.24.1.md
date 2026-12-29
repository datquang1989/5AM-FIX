# 5 A.M Pickleball Team v2.24.1 — Đổi mật khẩu lần đầu

## Thao tác trên Netlify

1. Admin vào **Tài khoản thành viên**, tìm đúng hồ sơ rồi chọn **Cấp tài khoản** nếu chưa cấp. Gửi riêng mã đăng nhập và mật khẩu tạm cho thành viên. Mật khẩu tạm có hiệu lực tối đa 7 ngày. Nếu đã cấp còn hiệu lực, dùng lại thông tin vừa cấp.
2. Thành viên chọn **Đăng nhập thành viên** trên app, nhập mã đăng nhập và mật khẩu tạm mới nhất. Kiểm tra đúng tên hồ sơ.
3. Khi thấy **Đã xác minh mật khẩu tạm**, chỉ cần nhập mật khẩu mới vào hai ô. Mật khẩu mới dài 12–128 ký tự, khác mật khẩu tạm, không có khoảng trắng ở đầu hoặc cuối. Có thể bật **Hiện mật khẩu để kiểm tra** khi đang ở nơi riêng tư.
4. Bấm **Lưu mật khẩu mới**. Khi thành công, trang **Tài khoản của tôi** hiện thông báo ngay trên tên thành viên. Từ lần sau dùng mật khẩu mới.
5. Nếu tải lại trang hoặc mở lại biểu mẫu trước khi lưu, app có thể hỏi **Mật khẩu tạm gần nhất do Admin cấp cho thành viên**. Nhập lại mật khẩu đã dùng đăng nhập, kiểm tra trình duyệt không tự điền thông tin của quản trị viên. Khi đổi mật khẩu chủ động sau lần đầu, cần mật khẩu hiện tại của chính thành viên.

## Nếu chưa đổi được

- Ở v2.24, thông báo “Mật khẩu hiện tại không đúng” báo rằng máy chủ chưa chấp nhận mật khẩu trong ô đầu. Lần gửi đó chưa thay đổi mật khẩu. Hãy kiểm tra tên người đang đăng nhập và thử lại bằng mật khẩu tạm mới nhất, giữ đúng chữ hoa, chữ thường và ký tự đặc biệt.
- Nếu quên hoặc hết hạn, Admin có thể bấm **Cấp lại** cho đúng người. Thao tác này vô hiệu hóa mật khẩu và các phiên đăng nhập trước đó. Người nhận cần đăng nhập lại bằng thông tin vừa cấp. Không bấm Cấp lại chỉ để xem mật khẩu cũ.
- Nếu đang thử nhiều vai trò trên cùng máy, dùng cửa sổ riêng tư cho tài khoản thử và để thành viên tự đặt mật khẩu chính thức. Không gửi mật khẩu cho người hỗ trợ.
- Nếu mất kết nối ngay sau khi lưu, thử đăng nhập bằng mật khẩu mới trước khi yêu cầu cấp lại. Nếu cần hỗ trợ, chỉ cung cấp phiên bản, bước gặp lỗi và ảnh đã che thông tin đăng nhập.

## Cập nhật site cũ

- Sao lưu dữ liệu và giữ commit hiện tại. Nếu site đang chạy đúng v2.24, phần sửa cho người dùng nằm trong **public/index.html** của gói ZIP. Có thể cập nhật riêng file đó nếu chưa tùy chỉnh, hoặc đưa toàn bộ gói vào repo hiện tại để đồng bộ mã nguồn, tài liệu và kiểm thử. Giữ nguyên các cấu hình riêng.
- Nếu đang ở phiên bản cũ hơn, dùng toàn bộ gói và xem thêm hướng dẫn nâng cấp tương ứng. Giữ nguyên site Netlify, kho dữ liệu, biến môi trường và repo đang liên kết. Không cần khôi phục dữ liệu hay cấp lại hàng loạt tài khoản khi nâng từ v2.24.
- Sau khi GitHub và Netlify cập nhật xong, tải lại trang đăng nhập, kiểm tra nhãn v2.24.1 và thử bằng một tài khoản thử. Nếu biểu mẫu cũ vẫn đang mở, đăng xuất rồi đăng nhập lại để thấy biểu mẫu hai ô.
- File HTML demo chứa danh sách thành viên mẫu từ bản thử trước. Chỉ dùng trên máy cá nhân, không đưa lên GitHub hoặc thư mục public. Mở trực tiếp, chọn **Tài khoản thành viên (thử)**, cấp tài khoản thử rồi bấm **Mô phỏng đăng nhập**. Chỉ dùng DEMO-MATKHAU lúc đăng nhập lần đầu, nhập DEMO-DA-DOI ở cả hai ô mới và dùng mã này cho lần đăng nhập thử tiếp theo.

## Phạm vi kỹ thuật

Bản sửa chỉ giữ mật khẩu tạm đã nhập trong bộ nhớ của biểu mẫu vừa mở để gửi kiểm tra lại lúc lưu. App không ghi mật khẩu vào bộ nhớ lưu trữ trình duyệt. Máy chủ vẫn kiểm tra mật khẩu hiện tại và phiên thành viên. Các kiểm thử tích hợp sử dụng dữ liệu giả, mô phỏng giao diện và kho Netlify Blobs. Chưa chạy trên site thật.
