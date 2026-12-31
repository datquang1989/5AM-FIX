# 5 A.M Pickleball Team · v2.40

## Thử trong hai phút

Mở **5AM-v2.40-demo.html** bằng trình duyệt, chọn **Thử Thách đấu**. Cặp Thanh Hà – Mai Chi đã lên bảng. Anh đang đóng vai Minh Anh, người muốn tìm đồng đội để đấu với cặp này.

1. Ngay trên thẻ của Thanh Hà – Mai Chi, chọn **Mời một đồng đội cụ thể**, chọn **Bảo Ngọc** rồi **Gửi lời mời**.
2. Dùng **Đổi vai thử** chuyển sang Bảo Ngọc. Trong **Lời mời & kèo**, bấm **Đồng ý ghép đôi**. Đề nghị tự gửi cho Thanh Hà và Mai Chi.
3. Đổi vai lần lượt sang Thanh Hà và Mai Chi. Mỗi người bấm **Đồng ý thi đấu** một lần. Người cuối cùng sẽ thấy **Đã ráp kèo**. Minh Anh và Bảo Ngọc có thể xem ngay kết quả khi đổi lại vai.
4. Tải lại trang để làm mới dữ liệu mẫu. Chọn **Thử Thách đấu** rồi **Đăng tìm · Tự ghép người đầu tiên**. Đổi sang Bảo Ngọc, vào **Tìm đối thủ** và bấm **Ghép với Minh Anh**. Lặp lại bước 3.

Bản demo dùng các tên mẫu và chỉ giữ thay đổi trong trang đang mở. Thử lần lượt các vai trên cùng trang. Để nhiều điện thoại thật cùng nhận lời mời, cần dùng chung một bản web có máy chủ.

## Chọn đúng luồng

| Nhu cầu | Thành viên thao tác | App xử lý | Chủ kèo hoặc quản trị |
| --- | --- | --- | --- |
| Chưa có đồng đội và đối thủ | Chọn **Đăng ký thi đấu**, chọn thể thức, ngày, buổi và gửi. Kèo 1 đấu 2 có thêm vị trí. | Gom người cùng ngày, buổi và thể thức. Gợi ý sẵn đội hình đơn hoặc đôi đủ điều kiện. | Kiểm tra, chỉnh nếu cần, nhập số chai và xác nhận đã thống nhất trước khi tạo kèo. |
| A muốn lập cặp với B | A vào **Mời đồng đội** và gửi. B bấm **Đồng ý lập đội**. | Tự đưa A–B lên bảng **Tìm đối thủ** ngay. Với MLP, đủ thành viên đồng ý mới lên bảng. | Theo dõi tiến độ. |
| A biết cả đồng đội và đối thủ | A vào **Thách đấu đối thủ**, chọn đủ người và gửi một lần. | Tính A đã đồng ý. Mỗi người còn lại phản hồi một lần. Tự tạo trận khi đủ xác nhận. | Quản lý kết quả sau khi có trận. |
| C đã có đội trên bảng và muốn đấu với A–B | Người lập đội C chọn **Nhận kèo** trên thẻ A–B. | Dùng lịch và điều kiện của A–B. Người bấm đã đồng ý. Ba người còn lại xác nhận trận cụ thể. | Không cần duyệt lại trận. |
| C đến một mình, muốn gặp A–B | C vào **Tìm đối thủ**, chọn đăng tìm hoặc mời D ngay trên thẻ A–B. | Khi D đồng ý, tự gửi cho A và B. Mỗi người trong A–B đồng ý một lần là thành trận. | Theo dõi ngay cả khi C vẫn đang tìm người. |

### Những bước đã rút gọn

- Trên v2.39, B đồng ý đã đủ để lập cặp A–B. v2.40 ghi rõ **Đồng ý lập đội** và **Đồng ý thi đấu** để phân biệt hai quyết định. Đăng lên bảng chưa phải cam kết thi đấu với bất kỳ đối thủ nào.
- Nếu đã biết đủ bốn người, dùng **Thách đấu đối thủ** để bỏ qua bước lập đội và tìm đối thủ. Tổng cộng có một lần gửi và ba lượt đồng ý.
- C đến một mình có thể nhận đúng kèo đang xem mà không cần tạo cặp riêng rồi quay lại tìm A–B. Lịch, sân, ghi chú, đơn giá và số chai lấy theo kèo đó. C và D không phải đồng ý lần nữa.
- Khi hai đội đã lập sẵn, người nhận kèo xem điều kiện ngay trên thẻ và bấm một lần. Đã bỏ hộp hỏi lại.
- Với đăng ký tự do, Chủ kèo không cần chọn từng người nếu dùng đội hình gợi ý. App ưu tiên nhóm đủ người khi mở lần đầu và sau khi chốt kèo. Khi tải mới, app giữ lựa chọn thủ công, bỏ người đã rút và yêu cầu kiểm tra lại.

## Nếu có thay đổi

- **Đăng tìm** công khai tên C trên thẻ A–B. Chỉ người đầu tiên còn trống buổi và chủ động bấm ghép được nhận. C có thể chọn **Dừng tìm đồng đội** khi chưa ai nhận.
- **Mời đích danh** chỉ gửi yêu cầu cho D trước. Chủ kèo và quản trị có thể theo dõi tiến độ. A–B chỉ nhận yêu cầu sau khi D đồng ý. Nếu D từ chối hoặc chuyển sang đăng ký kèo khác cùng buổi trước khi trả lời, C có thể tìm người khác.
- Nếu A hoặc B từ chối đề nghị cụ thể, cặp A–B vẫn trên bảng. Nếu một người rút đội hình A–B, các đề nghị liên quan khép lại. Khi nhiều cặp cùng nhận, đề nghị đầu tiên đủ xác nhận sẽ thành trận, những đề nghị khác tự khép lại.
- App kiểm tra trùng buổi theo ngày và buổi của các kèo và đăng ký thách đấu. Nếu C đã đăng ký chờ Chủ kèo trong buổi đó, cần hủy đăng ký chờ trước khi chuyển sang nhận kèo. Danh sách mời riêng chỉ gồm thành viên còn trống và có tài khoản hoạt động.
- Vào **Kèo của tôi → Lời mời & kèo** để xem ai còn cần trả lời. Khi trang web đang mở, app kiểm tra thay đổi mỗi 30 giây. Trong lúc chọn người hoặc nhập liệu, có thể bấm **Tải lại** sau khi thao tác xong. Đây là thông báo trong app.

## Chủ kèo và quản trị

Vào **Thách đấu → Đăng ký thành viên & lời mời** để xem hàng chờ và lời mời. Người quản lý không bấm đồng ý thay thành viên. Qua **Kèo hiện tại & thống kê** để xem trận đã tạo. Chủ kèo dùng **Nhận quản lý kèo** cho trận thành viên tự lập chưa có người quản lý để nhập kết quả. Quản trị vẫn có quyền quản lý chung. Khách mời và tài khoản thủ quỹ không có quyền nhận lời mời thách đấu thay thành viên.

Gợi ý tự động xét tối đa 18 người có điểm trình trong nhóm, ưu tiên người chờ trước, giới hạn chênh lệch trung bình hai bên ở 0,20 và xét cả lịch sử gặp nhau. Nếu không có phương án phù hợp, hoặc khi đánh MLP và 1 đấu 2, Chủ kèo chọn người thủ công. Điều kiện và đội hình cuối cùng của hàng chờ do Chủ kèo hoặc quản trị chốt.

## Dùng gói mã nguồn

- **5AM-v2.40.zip** chứa giao diện, Netlify Functions và kiểm thử. Mở `public/index.html` sau khi giải nén để thử cục bộ với dữ liệu riêng. Dùng file demo ở trên để đổi vai nhanh. Cả hai thao tác đều không cập nhật site đang chạy.
- Khi triển khai, sao lưu dữ liệu trước, giữ nguyên site, kho dữ liệu và cấu hình hiện có. Cập nhật đồng thời giao diện và thư mục `netlify`. Không đưa bản JSON riêng của Team hoặc file demo lên thư mục public.
- Nếu nâng từ v2.18, xem thêm `HUONG-DAN-NANG-CAP-v2.39.md` về đối chiếu Thu/Chi và kèo. Tránh khôi phục đè lên dữ liệu mới chỉ để cập nhật giao diện. Bản sao lưu cũ có thể thiếu dữ liệu và khôi phục có thể đóng lời mời đang mở.
- Kiểm tra mã nguồn trên Node.js 22 bằng `npm ci` rồi `npm test`. Bộ kiểm thử dùng dữ liệu giả lập.
