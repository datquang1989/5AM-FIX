# 5 A.M Pickleball Team v2.24 — Thành viên đăng ký, Chủ kèo ráp cặp

## 1. Bố cục Thách đấu
Giữ hai phần độc lập:
- **Kèo hiện tại & thống kê**: giữ nguyên màn hình thống kê, bảng xếp hạng, lịch sử, lên kèo trực tiếp, nhập kết quả và quy tắc đóng quỹ của phiên bản cũ. Kèo được ráp chính thức từ phần đăng ký sẽ xuất hiện ở đây.
- **Đăng ký thành viên**: thành viên đăng ký cho chính mình bằng tài khoản đã gắn ID hồ sơ; Admin/Chủ kèo xem hàng đợi, lọc theo ngày, buổi, thể thức, ráp cặp và tạo kèo. Không tự sinh kèo, điểm trình, điểm danh hoặc phí khi một người đăng ký.

## 2. Thành viên thao tác (trực tuyến)
1. Mở đường dẫn app Netlify cũ, vào cổng thành viên, đăng nhập tài khoản cá nhân đã cấp ở v2.22. Đổi mật khẩu lần đầu nếu được yêu cầu.
2. Chọn **Đăng ký thách đấu**, chọn ngày hôm nay hoặc tương lai, buổi sáng/chiều/tối, thể thức Đơn, Đôi, 1 chấp 2, Team MLP. Với 1 chấp 2 chọn bên một người/hai người hoặc linh hoạt.
3. Ghi chú ngắn nếu cần, gửi đăng ký. Tên được lấy từ hồ sơ, không cần trùng tên Zalo; không được đăng ký thay người khác bằng tài khoản cá nhân.
4. Xem trạng thái đăng ký của mình; có thể hủy khi đang chờ. Khi đã ráp kèo chính thức, xem đối thủ, điều kiện kèo và liên hệ Chủ kèo nếu cần thay đổi.
5. Mỗi người chỉ có một đăng ký đang chờ hoặc kèo ghép đang hoạt động trong cùng ngày và buổi. Không trùng thể thức trong một ca. Dữ liệu thành viên khác không công khai ở cổng thành viên.

## 3. Chủ kèo ráp cặp
1. Đăng nhập quyền Chủ kèo hoặc Admin, vào **Thách đấu → Đăng ký thành viên**.
2. Chọn nhóm cùng ngày, buổi, thể thức. Danh sách thể hiện tên, điểm trình tương ứng thể thức và thông tin đăng ký.
3. Với kèo Đơn và Đôi, dùng **Gợi ý cân bằng** hoặc tự chọn bên A/B. Gợi ý ưu tiên người chờ lâu nhất có thể tìm được kèo phù hợp, sau đó giảm chênh lệch điểm trung bình hai bên; ngưỡng gợi ý tối đa 0,20 điểm trình. Xét thêm chênh lệch trình trong một đôi và nhóm người đã chơi chung gần đây (25 kèo có kết quả gần nhất cùng thể thức). Xét tối đa 18 đăng ký đầu tiên có điểm trình hợp lệ. Đây là gợi ý thực dụng, không tối ưu toàn bộ lịch, không phải xác suất chiến thắng và không tự tạo trận. Chủ kèo vẫn có thể chọn thủ công ngoài ngưỡng khi đã thống nhất.
4. Kèo 1 chấp 2 và MLP được ráp thủ công; app kiểm tra số người, vai trò và đội MLP 2 nam + 2 nữ mỗi bên.
5. Xác định số chai nước/người thua, ghi chú; liên hệ người chơi để chốt thành phần và điều kiện. Tick xác nhận đã thống nhất và bấm **Tạo kèo chính thức**. App chưa có bước xác nhận riêng của từng người đối với cặp được đề xuất; Chủ kèo chịu trách nhiệm chốt thỏa thuận.
6. Kèo tự chuyển về **Kèo hiện tại & thống kê**. Cập nhật tỷ số và quỹ theo cơ chế hiện tại. Không ghi tiền, điểm trình hoặc thống kê kết quả chỉ từ việc đăng ký/ráp cặp.
7. Các đăng ký đã ghép không còn ở hàng chờ. Nếu cần thay đổi một kèo đã ráp nhưng chưa có kết quả/thu quỹ/khóa, Admin hoặc Chủ kèo đã tạo dùng **Hủy ráp**. Những đăng ký còn hợp lệ trở lại hàng chờ theo thứ tự cũ. Không sửa trực tiếp đội hình hoặc điều kiện của kèo liên kết: hãy hủy ráp rồi tạo lại. Kèo có kết quả phải quản lý theo quy trình hiện tại.
8. Hai Chủ kèo cùng chọn một người: máy chủ kiểm tra lại trạng thái và ghi đăng ký + kèo chính thức trong cùng một lần cập nhật có điều kiện (CAS). Nếu dữ liệu đã đổi, tải mới và ráp lại. Kèo thủ công cũ chỉ có ngày, không đủ thông tin để kiểm tra trùng buổi chính xác; Chủ kèo vẫn cần kiểm tra lịch thực tế.

## 4. Thử trên máy bằng HTML (không cần GitHub/Netlify)
1. Tải **5AM-v2.24-demo.html**, mở trực tiếp bằng Chrome/Edge (file://).
2. Vào Thách đấu → Đăng ký thành viên → **Thêm nhanh đăng ký thử (chỉ trên máy)**. Chọn lần lượt 4 thành viên khác nhau, cùng ngày/buổi, thể thức Đôi. Mỗi lần thêm một người. Để thử Đơn, chọn 2 người và thể thức Đơn.
3. Chọn nhóm đăng ký vừa tạo, bấm Gợi ý cân bằng hoặc chọn thủ công A/B. Nếu không tìm được cặp đạt ngưỡng, chọn thủ công sau khi xem điểm trình.
4. Nhập số chai nước, xác nhận đã thống nhất, tạo kèo thử. Thẻ kèo đã ráp thử hiển thị ở phần Kèo hiện tại & thống kê nhưng không tính vào thống kê/quỹ thực tế.
5. Có thể vào mô phỏng tài khoản thành viên theo hướng dẫn v2.22, chọn Đăng ký thách đấu để thử từ góc nhìn thành viên. Chỉ dùng mật khẩu giả và dữ liệu thử. Không có link thật gửi Zalo, không đồng bộ lên máy chủ.
6. Mô phỏng lưu riêng trên trình duyệt; xóa dữ liệu thử của phần thách đấu không xóa kèo chính thức. File HTML mới có thể không dùng chung localStorage với file cũ.

## 5. Nâng cấp GitHub/Netlify cũ
- Trước khi đổi phiên bản: sao lưu đầy đủ dữ liệu từ app đang chạy, giữ commit mã nguồn cũ. Kiểm tra số thành viên, kèo/giải và số dư quỹ.
- Dùng toàn bộ **5AM-v2.24.zip**, giải nén và thay các file tương ứng trong repository GitHub đang kết nối với site Netlify cũ. Không chỉ thay HTML; có thêm netlify/functions/challenge.mjs, netlify/lib/challenge24.mjs và cập nhật member/state. Giữ nguyên site, repository, Netlify Blobs và các biến môi trường hiện có.
- Commit/push, theo dõi deploy logs. Mở lại link Netlify cũ, thử Admin/Chủ kèo và tài khoản thành viên đã có. Việc nâng mã nguồn trên cùng site không yêu cầu restore dữ liệu hoặc cấp lại tài khoản nếu kho dữ liệu còn nguyên.
- Không đưa file demo HTML vào public hoặc triển khai nó: demo có roster gốc để thử riêng. File public/index.html trong ZIP dùng dữ liệu trên máy chủ.
- Kiểm tra thực tế bằng 2–4 tài khoản thử: đăng ký, hủy, ráp, cập nhật, hủy ráp chưa có kết quả; kiểm tra song song hai Chủ kèo, kiểm tra tách biệt quyền thành viên và Chủ kèo. Sau đó xác nhận thống kê và quỹ cũ vẫn đúng.
- Không restore chỉ vì nâng cấp. Restore thật sự áp dụng quy tắc bảo mật cũ: vô hiệu tài khoản đã cấp (cần cấp lại), đóng/giải phóng đăng ký đang chờ theo quy tắc khôi phục; giữ lịch sử kèo trong bản sao lưu hợp lệ. Không ghi đè dữ liệu đang sử dụng bằng seed/demo.
- Tránh hạ mã nguồn xuống trước v2.24 trong khi còn danh sách chờ hoặc kèo đã ráp có liên kết mới; bản cũ không có các kiểm tra bảo vệ mới. Nếu phát sinh sự cố, sao lưu trạng thái trước, kiểm tra deploy logs và xử lý trước khi quay lại bản cũ.

## 6. Kiểm thử và phạm vi
Có kiểm thử tự động logic đăng ký, phân quyền, ngăn trùng ca, xác nhận điều kiện kèo, chống ghi đè đồng thời, ghi nguyên tử, hủy ráp/hoàn hàng chờ, bảo vệ kèo liên kết, MLP/1 chấp 2 và mô phỏng HTML. Chưa xác nhận giao diện trên trình duyệt thật hoặc triển khai Netlify thực tế của anh; cần thực hiện các bước kiểm tra trên site cũ trước khi dùng chính thức.
