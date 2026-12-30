# 5 A.M Pickleball Team v2.30

**30/12/2026 · Đăng ký giải đấu, bàn giao tài khoản và lịch sân cá nhân**

## Xem thử trên máy

Mở **5AM-v2.30-demo.html** bằng trình duyệt sau khi tải về. Chọn **Xem trang Cá nhân → Lịch thi đấu**. Minh Anh có ba trận Mini Game lần lượt ở sân 1, 3, 2 và hai trận giải giao hữu vào một ngày khác. Chọn tên giải ở bộ lọc để xem riêng. Giờ và kết quả là dữ liệu minh họa.

Tải lại file rồi chọn **Thử quản trị**. Chọn tab **Giải đấu** để thử tạo giải hoặc **Tài khoản thành viên (thử)** để thử cấp tài khoản và xuất Excel. Bản thử dùng mã giả, không gửi tin, không kết nối dữ liệu thật. Tải lại trang sẽ đặt lại dữ liệu mẫu.

## 1. Mở giải và chốt đội hình

1. Admin hoặc Chủ kèo vào **Giải đấu → + Mở đăng ký Giải đấu**. Nhập tên, ngày, buổi, thể thức, số chỗ và thông tin sân nếu đã có. Giữ dấu chọn **Mở đăng ký chung cho thành viên có tài khoản** rồi tạo giải. Số chỗ tính theo người. Ví dụ giải 8 đôi cần 16 chỗ.
2. Gửi đường dẫn chung của app vào nhóm Zalo. Từng thành viên đăng nhập và chọn **Tổng quan → Hoạt động đang mở đăng ký → Đăng ký tham gia**. Nếu có nhiều hoạt động, bấm **Xem thêm**. Cũng có thể vào **Giải đấu** rồi chọn tên giải. Hệ thống dùng mã thành viên nên tên Zalo có thể khác tên hồ sơ.
3. Khi hết chỗ, người tiếp theo vào hàng chờ. Khi có người hủy, app đôn người đứng đầu. Bấm **Tải lại** để cập nhật trạng thái. Đăng ký không tự tính là đã điểm danh hay đã thi đấu.
4. Người quản lý mở giải và chọn **Đóng đăng ký để bổ sung** nếu cần thêm thành viên hoặc khách mời. Khách không cần tài khoản. Nếu đã đủ chỗ, người thêm sau cũng xếp hàng chờ.
5. Bấm **Lập danh sách thi đấu** hoặc **Đóng đăng ký & lập danh sách** nếu vẫn đang mở. App nạp những người đang hoạt động đã có chỗ. Kiểm tra ghép cặp, nhóm nam/nữ, số người mỗi đội và điều kiện thể thức. Với chế độ tự chia Team, bấm **Chia team cân bằng**. Kiểm tra số sân và giờ trước khi lưu.
6. Sau khi **Chốt đội hình & lưu giải đấu**, app giữ mã sự kiện và lịch sử phản hồi. Không mở đăng ký lại trên giải đã chốt. Chỉ Chủ kèo của giải và Admin quản lý được danh sách.

## 2. Cấp tài khoản, sao chép và xuất Excel

**Gửi cho một người.** Admin vào **Tài khoản thành viên**, tìm đúng hồ sơ rồi bấm **Cấp tài khoản**. Chạm **Sao chép để gửi Zalo**, mở cuộc trò chuyện riêng với người nhận, nhấn giữ ô soạn tin và chọn **Dán**. Kiểm tra đúng tên rồi gửi. Nếu thiết bị có nút **Chia sẻ…**, có thể chọn Zalo khi ứng dụng xuất hiện trong danh sách. Nếu trình duyệt chặn sao chép, chạm vào khung tin nhắn để chọn chữ và sao chép thủ công.

**Xuất cho nhiều người.** Cấp lần lượt trong cùng cửa sổ. Kéo xuống cuối danh sách, chọn **Kèm mật khẩu tạm vừa cấp** nếu cần rồi bấm **Xuất Excel tài khoản (.xlsx)**. Mặc định cột mật khẩu để trống. File bao gồm tất cả hồ sơ thành viên, kể cả khi đang lọc theo tên, và loại khách mời.

| Dòng trong file | Ý nghĩa |
|---|---|
| Chưa cấp | Chưa có tài khoản. |
| Cấp lần đầu | Lần cấp gần nhất là tạo tài khoản mới từ v2.30. |
| Cấp lại | Admin đã thay mật khẩu tạm, mật khẩu và phiên đăng nhập cũ mất hiệu lực. |
| Đã cấp trước đây | Có tài khoản từ bản cũ, chưa có dữ liệu để phân biệt lần đầu hay cấp lại. |

Cột trạng thái cho biết thành viên còn chờ đổi, đã tự đổi, đã bị khóa hoặc cần cấp lại. Khi xuất, app đối chiếu từng lần cấp với máy chủ. Chỉ mã tạm còn chờ đổi, đúng lần cấp và do Admin vừa tạo trong cửa sổ hiện tại mới được đưa vào file nếu đã đánh dấu tùy chọn.

- **15 phút** là thời gian tối đa giữ từng mã trong bộ nhớ để sao chép và xuất. **Ẩn tin nhắn** vẫn giữ mã trong thời gian này. Đóng cửa sổ tài khoản, tải lại trang, đăng xuất hoặc chọn **Xóa mã khỏi bộ nhớ** sẽ xóa mã khỏi phiên xuất. Nút này không xóa tài khoản.
- **7 ngày** là hạn dùng mật khẩu tạm trên site thật nếu chưa đổi hay cấp lại. Thành viên cần đổi ở lần đăng nhập đầu tiên. App không lấy lại mật khẩu đã cấp trước đó hoặc mật khẩu thành viên tự đặt. Chỉ cấp lại khi cần, vì thao tác này làm mất hiệu lực đăng nhập cũ.
- File Excel có mật khẩu không được mã hóa. Giữ trên máy riêng, không gửi vào nhóm, xóa sau khi bàn giao. Xóa bộ nhớ app không xóa file đã tải, nội dung đã sao chép hoặc tin nhắn đã gửi.

## 3. Lịch thi đấu của tôi

Sau khi đăng nhập, chọn **Tên thành viên · Cá nhân → Lịch thi đấu**. Mục **Của tôi** cũng có lối tắt **Xem lịch theo sân**. Vẫn giữ 10 tab chung của Team.

- Các trận được sắp theo ngày, giờ bắt đầu và sân. Từng dòng có vòng, giờ bắt đầu và kết thúc theo kế hoạch, sân, đồng đội, đối thủ và tỷ số nếu đã nhập. Điểm của bên mình đứng trước. Chạm tên sự kiện để xem toàn bộ giải.
- Nếu có nhiều sự kiện đã xếp lịch, dùng **Lọc theo sự kiện**. Trận được chuyển sân hoặc giờ riêng sẽ ưu tiên lịch của trận. Khi thiếu giờ bắt đầu sự kiện, app dùng giờ dự kiến theo buổi như lịch chung. Nhấn **Tải lại** sau khi ban tổ chức đổi lịch hoặc kết quả.
- Chỉ hiện trận đã phân người hoặc nội dung tính cho toàn đội. Chưa biết đối thủ vòng sau, chưa được phân công hoặc mới có chỗ thì không tự sinh trận riêng. Hoạt động chưa có lịch sân cá nhân nằm bên dưới. Mở mục lịch đã kết thúc để xem lại các trận có lịch cũ.

## Cập nhật trên GitHub và Netlify hiện tại

1. Sao lưu đầy đủ từ Admin. Giữ commit đang chạy và đối chiếu mọi tùy chỉnh riêng trên GitHub trước khi cập nhật.
2. Giải nén **5AM-v2.30.zip**. Đưa nội dung vào thư mục gốc của đúng repository và nhánh đang kết nối Netlify. Cập nhật đồng bộ thư mục public, netlify, tests, hai file package và netlify.toml. Không thay public/index.html bằng file demo. Nếu chạy kiểm tra cục bộ, dùng Node.js 22 rồi chạy `npm ci` và `npm test`.
3. Giữ site, tên miền, biến môi trường và kho Netlify Blobs hiện có. Nâng cấp mã không yêu cầu nhập lại dữ liệu hay cấp lại tài khoản. Không khôi phục bản sao lưu chỉ để nâng cấp.
4. Sau khi triển khai thành công, tải lại trang, kiểm tra v2.30. Dùng hồ sơ thử để kiểm tra đăng ký một giải, cấp mã và xem lịch. Không cấp lại tài khoản của người đang sử dụng để thử.
5. Nếu cần quay lại, triển khai lại toàn bộ commit trước. Đổi phiên bản mã không hoàn tác dữ liệu hoặc mật khẩu đã thay đổi. Bản cũ không hỗ trợ chốt giải đã mở đăng ký bằng v2.30.
