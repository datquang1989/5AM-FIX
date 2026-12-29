# 5 A.M Pickleball Team v2.28 – Thách đấu

## Thử nhanh hai vai với dữ liệu mẫu

Mở 5AM-v2.28-demo.html bằng trình duyệt. Chọn **Thử Thách đấu → Kèo Đôi → Gửi đăng ký cho Chủ kèo**. Màn hình báo cần thêm ba người. Bấm **Mô phỏng thêm người**, rồi **Thử làm Chủ kèo**. Có tám người trong nhóm. Bấm **Gợi ý cân bằng**, nhập số chai và ghi chú sân, giờ. Đánh dấu đã thống nhất rồi tạo kèo thử. Làm tiếp lần hai cho bốn người còn lại. Chọn **Xem lại như Minh Anh** để kiểm tra đội hình của mình.

Chuyển vai và thêm hàng loạt chỉ có trong demo. Tải lại trang trình duyệt sẽ đặt lại mô phỏng. Nút **Tải lại** bên trong mục Thách đấu dùng để cập nhật trạng thái.

## Thành viên

- Vào **Thách đấu → Đăng ký thách đấu**. Chọn thể thức, ngày và buổi. Kèo 1 chấp 2 cần chọn vai trò. Có thể ghi giờ, sân hoặc người muốn đánh cùng. Ghi chú là nguyện vọng để Chủ kèo đọc, không tự động cố định đồng đội.
- Mỗi người có một lượt đang chờ hoặc đã ghép trong một ngày và buổi, kể cả khi đổi thể thức. Muốn thay đổi, hủy lượt chờ và đăng ký lại. Hệ thống không tự đối chiếu giờ của Mini Game, Tập luyện hoặc kèo tạo thủ công thiếu thông tin buổi.
- Mục **Đăng ký của tôi** hiển thị số người cùng nhóm và số còn thiếu. Bấm **Tải lại** để nhận thay đổi. Thành viên không thấy tên và ghi chú của người khác trong hàng chờ. Khi đã ráp, kiểm tra hai bên, lịch và điều kiện. Muốn thay đổi sau khi ráp, liên hệ Chủ kèo.

## Chủ kèo và Admin

Giữ hai phần trong tab Thách đấu. **Kèo hiện tại & thống kê** dùng để lên kèo thủ công, xem kèo và ghi kết quả. **Đăng ký thành viên** dùng để ráp từ danh sách chờ.

1. Bấm **Tải mới**, chọn nhóm cùng ngày, buổi và thể thức. Số kèo hiển thị được tính theo người và vị trí phù hợp, chưa xét chênh trình hoặc nguyện vọng.
2. Đơn cần hai người, đôi cần bốn. Nút **Gợi ý cân bằng** xét tối đa 18 người chờ lâu nhất, dùng trình đơn hoặc trung bình trình đôi. Ưu tiên người chờ lâu có phương án phù hợp, chênh tối đa 0,20 và có tính đến những người từng gặp gần đây. Mỗi lần gợi ý một kèo, không tối ưu đồng thời toàn bộ nhóm. Chủ kèo có thể chọn tay. Khi vượt ngưỡng, app hỏi xác nhận.
3. Kèo 1 chấp 2 cần một người bên đơn và hai người bên đôi. Người linh hoạt có thể ở một trong hai bên. MLP cần hai nam, hai nữ mỗi đội. Cả hai thể thức này chọn tay theo vị trí. Một người không thể giữ hai vị trí.
4. Kiểm tra đề nghị của từng người, điền số chai mỗi người thua theo quy định (1–50) và ghi chú sân, giờ. Sau khi thống nhất với người chơi, tích xác nhận và bấm **Tạo kèo chính thức**. Không tự tạo kèo khi đủ người. Người chưa được ghép vẫn chờ. Nếu cùng nhóm đủ người cho kèo tiếp theo, giao diện giữ nguyên mục ráp cặp. Nếu hai Chủ kèo cùng thao tác, người gặp thông báo thay đổi cần tải lại danh sách.
5. Tại **Đăng ký thành viên → Kèo đã ráp từ đăng ký**, Chủ kèo tạo kèo hoặc Admin có thể **Hủy ráp** khi chưa nhập tỷ số, chưa đóng quỹ, chưa khóa và còn hạn. Người đủ điều kiện quay về hàng chờ. Đăng ký và ráp cặp không tự ghi điểm hay thu tiền.

## Kiểm thử và cập nhật

Trong phép thử cục bộ sử dụng kho dữ liệu giả lập, một người đã chờ và tám người khác gửi cùng lúc. Bản 2.27 ghi được năm trong tám lượt mới. Bản 2.28 đọc lại trạng thái và thử ghi lại theo các khoảng chờ khác nhau khi xung đột. Cả tám lượt mới được ghi trong lần thử lại. Nếu vẫn quá tải, app báo để người dùng tải lại và kiểm tra trước khi gửi tiếp. Kết quả cục bộ không phải cam kết về khả năng chịu tải của Netlify.

Sao lưu đầy đủ, giữ phiên bản GitHub cũ. Giải nén 5AM-v2.28.zip và cập nhật nội dung vào đúng repository, nhánh và site cũ. Giữ các tùy chỉnh riêng. Triển khai đồng bộ public, netlify/functions, netlify/lib (có progress28.mjs mới), netlify.toml, package.json và package-lock.json. Giữ site, kho Blobs và biến môi trường. Không cần cấp lại tài khoản hay nhập lại dữ liệu. Không đưa bản demo vào public. Kiểm tra chân trang v2.28, thử một kèo trên site và đối chiếu hai vai. Có thể triển khai lại phiên bản trước nếu cần.
