# 5 A.M Pickleball Team v2.38

**30/12/2026 · Menu cá nhân, trang công khai và sao lưu toàn Team**

## Xem thử ngay

Tải `5AM-v2.38-demo.html` về máy và mở trực tiếp bằng trình duyệt. Bản này dùng dữ liệu minh họa, tách khỏi Team thật. Tải lại trang để đặt lại bản thử.

- **Tổng quan** ưu tiên hoạt động đang diễn ra, tiếp đến là lịch sắp tới. Bấm từng kết quả để mở tỷ số các trận. Chuyển giữa **Đôi** và **Đơn** trên bảng xếp hạng. **Khám phá** giới thiệu những gì người chơi có thể làm trong Team.
- **Xem trang Cá nhân** để so sánh 7 tab nhỏ với 10 tab chính. Cả hai dùng nền xanh navy, chữ thể thao đậm và vạch xanh chanh cho tab đang chọn. Trên màn hình nhỏ, một số trang có nút **Menu** để mở thanh điều hướng chính.
- **Thử sao lưu JSON** mở thẳng mục sao lưu. Tải bản mẫu về máy, chọn lại file và xem trước. Chỉ dùng file mẫu trong bản thử. Không nhập vào app thật.

## Cập nhật trên GitHub và Netlify hiện tại

1. Trước khi nâng cấp, dùng quyền quản trị trên app cũ để tải bản sao lưu đầy đủ, kiểm tra file đã có trên máy. Đợi các thay đổi trên thiết bị khác đồng bộ xong.
2. Giải nén `5AM-v2.38.zip`. Cập nhật nội dung vào đúng thư mục dự án của kho GitHub đang nối với site Netlify cũ. Giữ cấu trúc thư mục. Đưa lên cùng lúc `public/`, `netlify/`, `netlify.toml`, `package.json`, `package-lock.json`, các bài kiểm tra và tài liệu. Giữ nguyên biến môi trường và kho dữ liệu của site. Không đưa file sao lưu, file Excel mật khẩu hay HTML demo lên web.
3. Nếu kiểm tra ở máy phát triển, dùng Node 22, chạy `npm ci` rồi `npm test`. Sau khi Netlify triển khai xong, tải lại trang trên các thiết bị. Thử truy cập bằng cửa sổ riêng tư, tài khoản thành viên và tài khoản quản trị.
4. **Cập nhật trên cùng site không cần nhập lại JSON hay cấp lại tài khoản.** Đối chiếu số hồ sơ, sự kiện và số dư quỹ trước khi tải bản sao lưu v2.38 đầu tiên. Chỉ dùng chức năng khôi phục khi cần thay thế dữ liệu.

## Quyền xem trước khi đăng nhập

Người mở link có thể xem lịch, địa điểm, kết quả, tên người chơi xuất hiện trong kết quả và bảng xếp hạng. Mục Khám phá giới thiệu chức năng bằng nội dung công khai. Các thao tác đăng ký, lịch cá nhân và thống kê riêng yêu cầu tài khoản phù hợp. Trang công khai không hiển thị quỹ, danh bạ nội bộ, ghi chú sức khỏe hoặc lời mời riêng. Trước khi quảng bá, rà lại các tên, ngày giờ và địa điểm được phép công bố.

## Sao lưu và khôi phục

**Quản trị → Tổng quan → Sao lưu dữ liệu → Tải 1 file JSON toàn Team**. Kiểm tra file `5AM-sao-luu-day-du-YYYY-MM-DD.json` trong thư mục tải xuống. Nên lưu riêng theo từng ngày. File là văn bản chưa mã hóa, có thể chứa thông tin cá nhân, ghi chú nội bộ và sổ quỹ.

| Nhóm | Nội dung |
| --- | --- |
| Team | Cấu hình đã lưu, thành viên, khách mời và bảng mã đăng nhập |
| Hoạt động | Mini Game, giải đấu, tập luyện, lịch theo sân, các vòng, điểm số, danh sách và thứ tự đăng ký |
| Thách đấu | Kèo, kết quả, yêu cầu ghép, dữ liệu lời mời hiện còn lưu trên máy chủ |
| Vận hành | Số dư đầu kỳ, giao dịch, bóng, sân quen thuộc, phương án sân đã lưu, thông báo và ảnh đi kèm |

Thống kê được app tính lại từ dữ liệu thi đấu. File không chứa mật khẩu hoặc bản băm mật khẩu, phiên đăng nhập, đường dẫn mời riêng, biến môi trường Netlify, các bản sao lưu cũ trên máy chủ hay bản nháp và dữ liệu mô phỏng riêng trên từng thiết bị.

### Khi cần khôi phục

1. Chọn thời điểm không có người khác đang nhập kết quả hoặc ghi quỹ. Tải một bản dự phòng trước khi làm. Trình duyệt cũng sẽ được yêu cầu tải thêm file `5AM-truoc-khoi-phuc-YYYY-MM-DD.json` khi xác nhận. Kiểm tra thiết bị cho phép tải file.
2. Bấm **Chọn file JSON để khôi phục**. So tên Team, thời điểm, số hồ sơ, sự kiện, đợt đăng ký, lời mời, khoản quỹ và ảnh. Chọn file mới chỉ mở bản xem trước. Bấm **Bỏ chọn** để hủy.
3. Với file v2.38 trên cùng hệ thống, giữ dấu chọn **Giữ tài khoản hiện tại** nếu có. Máy chủ đối chiếu tên Team, toàn bộ mã hồ sơ, tên, giới tính, loại thành viên hay khách, trạng thái tạm nghỉ và mã đăng nhập. Khi dữ liệu không khớp, yêu cầu giữ tài khoản sẽ dừng trước khi ghi. Kiểm tra lại file trước khi quyết định tiếp tục.
4. Bấm **Xác nhận khôi phục** và nhập chính xác `KHOIPHUC`. Thao tác này thay thế dữ liệu hiện tại theo phạm vi của file. Các đợt đăng ký và lời mời đang mở sẽ đóng, yêu cầu chờ ghép sẽ hủy. Các kèo đã lập và danh sách đăng ký được giữ theo bản sao. Kiểm tra lại rồi mở đăng ký hoặc mời lại khi cần.
5. Đọc thông báo hoàn tất, tải lại app và so các số liệu đã xem trước, kiểm tra một kết quả, ảnh, số dư và một lần đăng nhập. Nếu quá trình dừng giữa chừng, xem danh sách các phần đã ghi. Các kho được ghi lần lượt, nên có thể mới khôi phục một phần. Giữ bản trước khôi phục, kiểm tra kết nối và đối chiếu trước khi thao tác tiếp.

**Tài khoản khi khôi phục.** Nếu bỏ chọn giữ tài khoản, dùng file cũ hoặc khôi phục sang hệ thống mới, quản trị cần cấp hoặc cấp lại quyền truy cập cho thành viên và khách. Trên hệ thống hoàn toàn trống, v2.38 nạp bảng mã từ file. Khi đã có bảng mã, máy chủ giữ bảng hiện tại để tránh dùng lại mã cũ cho người khác. Việc giữ tài khoản chỉ giữ quyền hiện có trên hệ thống đích.

### Vẫn dùng JSON kiểu cũ

Mở **Xuất JSON cơ bản hoặc dán JSON như trước** để xuất, sao chép hoặc dán nội dung và bấm **Kiểm tra JSON đã dán**. Các file đầy đủ định dạng 2.19, 2.21 và 2.38 đều được hỗ trợ. JSON cơ bản có phạm vi hẹp hơn, có thể thiếu ảnh, đăng ký, lời mời, bảng mã hoặc phương án sân. Ảnh được tham chiếu trong JSON cơ bản phải còn trên máy chủ. Dùng app Netlify để khôi phục bản có ảnh. Nút **Ảnh chụp dữ liệu máy chủ** vẫn cho phép tải từng kho theo ngày.
