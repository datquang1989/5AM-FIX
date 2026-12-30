# 5 A.M Pickleball Team v2.37

**30/12/2026 · Cấp tài khoản lần đầu hàng loạt và giao diện cá nhân**

## Cấp hàng loạt và xuất một file Excel

1. Đăng nhập bằng tài khoản quản trị. Mở **Tài khoản thành viên & khách**.
2. Kiểm tra số thành viên và số khách mời trong khung **Cấp lần đầu hàng loạt**. Nút này áp dụng cho toàn bộ danh sách dù đang lọc hoặc tìm kiếm.
3. Bấm **Cấp mới … tài khoản và xuất Excel**. Kiểm tra lại số lượng và xác nhận. Giữ nguyên cửa sổ đến khi có kết quả.
4. Kiểm tra file Excel trong phần tải xuống. Nếu điện thoại không hiện file, bấm **Xuất lại Excel kèm … mật khẩu tạm** ngay tại cửa sổ này. Thao tác xuất lại không cấp thêm tài khoản.
5. Đối chiếu cột **Tên đăng nhập**, **Lần cấp gần nhất**, **Trạng thái** và **Mật khẩu tạm**. Chỉ gửi riêng cho từng người. Không đưa file vào nhóm Zalo. Xóa bản chứa mật khẩu sau khi bàn giao.

**Một file cho toàn Team.** Mọi hồ sơ đều có tên đăng nhập. Cột mật khẩu chỉ chứa các mã tạm vừa cấp trong cửa sổ hiện tại, còn trong bộ nhớ và chưa bị thay thế, khóa hoặc đổi. Mã vừa cấp riêng trước đợt hàng loạt trong cùng cửa sổ cũng được kèm nếu còn hợp lệ.

**Hai mốc thời gian khác nhau.** Mỗi mã tạm có thể xuất tối đa 15 phút kể từ lúc cấp, trong khi mật khẩu tạm có hiệu lực đăng nhập lần đầu tối đa 7 ngày. Đóng cửa sổ quản lý hoặc tải lại trang sẽ xóa mã khỏi bộ nhớ. App không đọc lại mật khẩu cá nhân đã đổi.

## Tài khoản nào được giữ nguyên?

| Tình trạng | Cách xử lý |
|---|---|
| Thành viên hoặc khách đang hoạt động, chưa từng có tài khoản | Tạo một lần và yêu cầu đổi mật khẩu khi đăng nhập lần đầu |
| Đã hoạt động, đang chờ đổi mật khẩu hoặc đã khóa | Giữ nguyên |
| Mật khẩu tạm đã hết hạn hoặc tài khoản cần cấp lại | Giữ nguyên, quản trị quyết định riêng |
| Hồ sơ tạm nghỉ | Bỏ qua |
| Quản trị khác vừa cấp tài khoản | Bỏ qua, không ghi đè |

Nếu mất kết nối, giữ cửa sổ quản lý mở. Khi mạng ổn định, bấm **Tải lại** trong cửa sổ này, kiểm tra **Hồ sơ cần kiểm tra** nếu có, rồi chạy tiếp cho những người chưa cấp. Nếu máy chủ đã tạo tài khoản nhưng trình duyệt không nhận được mật khẩu, kiểm tra với người nhận hoặc quản trị khác trước khi chọn **Cấp lại** riêng cho người đó. Cấp lại sẽ thay mật khẩu và kết thúc các phiên đăng nhập hiện tại của người đó.

## Bảy tab cá nhân

Mười tab Team được giữ nguyên. Trong trang **Cá nhân**, biểu tượng, màu nền đậm và vạch xanh chanh cho biết tab đang mở.

| Tab | Màu nhận diện | Điểm nổi bật |
|---|---|---|
| Của tôi | Xanh dương | Lịch sắp tới, trạng thái kèo, kết quả gần nhất |
| Lịch thi đấu | Xanh biển | Giờ, sân và vòng đấu |
| Lịch Team | Xanh ngọc | Lọc và nhận diện từng loại hoạt động |
| Kèo của tôi | Cam | Đăng ký, mời đồng đội, thách đấu đối thủ |
| Thành tích | Vàng hổ phách | Số trận, thắng, thua và tỷ lệ thắng |
| Phong độ | Tím | Chuỗi kết quả và phân tích |
| Tài khoản | Hồng đậm | Tên đăng nhập và đổi mật khẩu |

Khách mời tiếp tục sử dụng bốn mục Đăng ký, Lịch, Kết quả và Xếp hạng.

## Thử trước và nâng cấp

- Mở **5AM-v2.37-demo.html** trên máy. Chọn **Xem trang Cá nhân** hoặc **Thử quản trị → Tài khoản thành viên (thử)**. Mật khẩu minh họa cố định chỉ dùng trong bản thử. Tải lại sẽ đặt lại dữ liệu mẫu.
- Sao lưu dữ liệu và giữ commit cũ. Giải nén **5AM-v2.37.zip** vào thư mục gốc của kho GitHub đang kết nối với Netlify. Đối chiếu các tùy chỉnh riêng trước khi cập nhật. Giữ nguyên site, tên miền, biến môi trường và kho Blobs, đặc biệt p5am-auth22.
- Cập nhật đồng thời **public/index.html** và **netlify/functions/member.mjs** cùng phần còn lại của gói. Không triển khai bản demo. Có thể dùng Node.js 22 với `npm ci` và `npm test` để chạy bộ kiểm thử.
- Sau khi triển khai, tải mới giao diện. Kiểm tra số hồ sơ chưa cấp trước khi xác nhận. Nâng cấp phiên bản không tự cấp tài khoản và không cần nhập lại dữ liệu.
