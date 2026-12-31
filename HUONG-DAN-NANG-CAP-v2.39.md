# 5 A.M Pickleball Team v2.39

## Kiểm tra bản sao v2.18 trên máy

1. Giải nén ZIP và mở `public/index.html` trong trình duyệt. File HTML độc lập v2.39 có nội dung giống hệt. Mỗi đường dẫn đến file có thể có dữ liệu cục bộ riêng. Hãy mở lại đúng file trên cùng trình duyệt.
2. Vào **Tổng quan → Sao lưu dữ liệu → Chọn file JSON để khôi phục**. Hoặc mở mục dán JSON, dán nội dung rồi bấm **Kiểm tra JSON đã dán**.
3. Xem **Đối chiếu JSON trước khi ghi**. Tìm theo ngày, tên, số tiền hoặc ghi chú trên mọi tháng. Cột Thu/Chi theo ngày giao dịch. Cột Thách đấu theo ngày thi đấu và có cả kèo chưa chốt ngày. Nếu thiếu dữ liệu, bấm **Bỏ chọn** và kiểm tra lại bản xuất.
4. Khôi phục thay thế dữ liệu đang có. Giữ bản dự phòng, bấm **Xác nhận khôi phục** và nhập `KHOIPHUC` khi chắc chắn. Trên bản cục bộ, app ghi và đọc lại từ bộ nhớ trình duyệt trước khi báo thành công. Nếu trình duyệt không cho lưu, chuyển sang cửa sổ thông thường có đủ dung lượng.
5. Tại **Thu/Chi** và **Thách đấu → Kèo hiện tại & thống kê**, chọn tháng hoặc **Mới nhất**. Ba dòng gần nhất của tháng nằm ngay phía trên. Mở nhóm **Kèo đã chốt** nếu đang thu gọn. Sau khi nhập, app đặt lại bộ lọc và mở tháng có dữ liệu mới nhất của từng tab.

## Đọc số tiền kèo

**Thực thu theo sổ** cộng các khoản thu kèo theo ngày ghi sổ. Mở **Xem các khoản thu theo ngày** để kiểm tra. **Đối chiếu công nợ theo kèo** phân bổ tiền cho kèo được chỉ định, sau đó ưu tiên kèo cũ chưa thanh toán của chính người nộp. Tiền nhận trong tháng có thể được phân bổ cho kèo tháng trước. App ghi chú phần phân bổ khác tháng và giữ nguyên số tiền giao dịch. Kiểm tra lịch sử trước khi thu thêm. Với file cũ, kiểm tra lại đơn giá mỗi chai nếu Team từng dùng giá khác mặc định.

## Giới hạn và nâng cấp

- Bản JSON Tổng quan v2.18 chứa hồ sơ, lịch, kèo, giao dịch và số dư đầu kỳ. Bản này thiếu dữ liệu ảnh gốc, nhật ký bóng, danh sách sân quen thuộc và phương án sân. Nên xuất thêm file Thu/Chi riêng từ v2.18 trước khi nâng cấp. Không cộng hai sổ giao dịch với nhau.
- Khi dữ liệu cục bộ chỉ có mã ảnh, app tạo bản dự phòng cục bộ giữ mã ảnh trước lần nhập tiếp theo. Bản dự phòng này không có nội dung ảnh và chỉ dùng trên máy. Bản đầy đủ trên Netlify vẫn yêu cầu ảnh gốc.
- Không đưa JSON của Team lên GitHub hoặc thư mục public. Mã nguồn không chứa dữ liệu người chơi thực tế. Mở HTML trên máy không thay đổi Netlify.
- Để cập nhật cùng site, giữ nguyên kho dữ liệu, biến môi trường và thứ tự mật khẩu Chủ kèo. Sao lưu trước rồi triển khai cả gói mã nguồn. Kiểm tra số liệu trên site trước khi ghi mới. Không cần khôi phục JSON nếu dữ liệu cũ đã đủ. Trên máy chủ, khôi phục JSON đời cũ sẽ thu hồi tài khoản cá nhân hiện có và đóng các đợt đăng ký. Xem thêm hướng dẫn v2.38.
