# 5 A.M Pickleball v2.21 — Đăng ký, điểm danh và lịch chơi
**Phát hành:** 29/12/2026

## 1. Điều mới và nguyên tắc sử dụng
- Đăng ký trước buổi chơi là **dự kiến tham gia**, KHÔNG đồng nghĩa đã có mặt hoặc đã được xếp trận.
- Chỉ quản trị hoặc chủ kèo sở hữu Mini game/Giải đấu được cấu hình đăng ký. Thủ quỹ/người xem không được xem danh sách đăng ký riêng hoặc quản lý link.
- Mỗi người được cấp một link riêng cho một hoạt động. Link là mã ngẫu nhiên 192 bit, chỉ lưu bản băm tại máy chủ. Người có link có quyền phản hồi thay người nhận, **không phải tài khoản xác minh danh tính**. Gửi riêng đúng người; không công bố link riêng vào nhóm chung, repo hay file sao lưu. Không cần mật khẩu quản trị để phản hồi.
- Cấp lại link sẽ vô hiệu link cũ. Thu hồi link không hủy phản hồi; có thể hủy chỗ riêng. Không lưu link gốc vào app/backup. Link không còn truy cập được sau ngày hoạt động hoặc khi bị thu hồi, tạo lại, khôi phục dữ liệu; khi hoạt động bắt đầu/đóng đăng ký, link không còn sửa được phản hồi.
- Quản trị có thể ghi đăng ký thay người chưa dùng link. Lượt có mặt không được tự động xác nhận từ đăng ký.
- Không tự động gửi Zalo, tin nhắn, thông báo đẩy hoặc cập nhật ứng dụng lịch bên ngoài. Cần người được mời mở link lại để kiểm tra vị trí, và quản trị chủ động thông báo nếu đổi lịch/dự bị lên chỗ.
- Hai yêu cầu đăng ký đồng thời được kiểm tra revision và ETag tại cùng kho state. Không cấp quá số chỗ; thứ tự ưu tiên theo lần ghi được máy chủ xác nhận, không phải thời điểm người dùng bắt đầu bấm.

## 2. Lên lịch trước cho buổi tập
1. Đăng nhập quản trị, tab **Tập luyện → Tạo buổi tập**.
2. Chọn thể thức **Chỉ điểm danh**, đặt tên, ngày, buổi, sân, giờ bắt đầu/kết thúc nếu có. Mặc định chọn **Lên lịch trước (chưa tính điểm danh)**. Tạo lịch tương lai bắt buộc dùng chế độ này.
3. Bấm tạo. Đợi lưu xong, hoạt động hiện ở trạng thái sắp diễn ra và mục lịch 7 ngày từ v2.20 nếu nằm trong kỳ.
4. Muốn đổi ngày, mở chi tiết → Thông tin sự kiện → Ngày; xác nhận. Chỉ đổi trước khi bắt đầu, không đổi về quá khứ; các phản hồi đã có được giữ nguyên. Thông báo lại cho người đã đăng ký.
5. Đến ngày chơi, bấm **Bắt đầu buổi tập**. Đăng ký tự đóng theo trạng thái, danh sách điểm danh bắt đầu rỗng. Tick người thật sự có mặt hoặc bấm Điểm danh ở danh sách đăng ký; không có điểm danh hàng loạt tất cả người đã đăng ký. Người không đăng ký nhưng có mặt vẫn được tick qua điểm danh hiện có.
6. Bấm **Kết thúc buổi tập**, kiểm tra và chốt. Bản ghi lên lịch trước chưa bắt đầu không tính vào chuyên cần. Nút **Điểm danh nhanh (hôm nay)** vẫn giữ thao tác cũ cho buổi đã tổ chức ngay.

## 3. Mở đăng ký và quản lý số chỗ
- Tại chi tiết hoạt động sắp diễn ra, vào mục **Đăng ký tham gia → Mở quản lý đăng ký** (chỉ hoạt động đã lưu trên server).
- Nhập số chỗ từ 1 đến 300, tick **Mở nhận đăng ký**, bấm **Lưu cài đặt**.
- Chọn từng thành viên hoặc khách mời đang hoạt động. Bấm **Tạo link riêng**, sao chép rồi gửi riêng. Nếu cấp lại, xác nhận vô hiệu hóa link cũ. Với người tạm nghỉ, không thể cấp link mới.
- Có thể dùng **Ghi đăng ký thay** hoặc **Ghi không tham gia** nếu thành viên báo trực tiếp. Sau khi đủ chỗ, phản hồi tham gia tiếp theo vào danh sách chờ.
- Danh sách hiển thị Có chỗ, Danh sách chờ (vị trí), Chưa phản hồi và Không tham gia. Nếu một người hủy chỗ, người đang chờ đầu tiên được lên chỗ; người hủy rồi đăng ký lại được xếp sau.
- Không giảm số chỗ thấp hơn số người đã có chỗ; đối chiếu và hủy chỗ cần thiết trước. Dùng **Tải lại** để lấy danh sách mới nhất (đặc biệt khi có người phản hồi cùng lúc). Nếu báo xung đột, tải lại trước khi thực hiện lại thao tác.
- Nếu người đã có chỗ chuyển sang tạm nghỉ, quản trị cần hủy chỗ bằng thao tác thủ công để tránh tự động thay đổi chỗ của người khác.
- Bỏ tick Mở nhận đăng ký và Lưu cài đặt để đóng sớm. Khi hoạt động bắt đầu, kết thúc, đã chốt hoặc quá ngày dự kiến, không nhận thay đổi phản hồi. Chỉ mở/tạo đăng ký lại khi hoạt động sắp diễn ra, còn đúng ngày và chưa chốt.
- Người được mời mở link trong trình duyệt, kiểm tra tên và lịch, chọn **Đăng ký tham gia** hoặc **Không tham gia**. Khi máy chủ xác nhận mới tính là đã ghi. Bấm Tải lại để xem trạng thái mới, đặc biệt nếu đang dự bị.
- **Mini game/Giải đấu:** mở đăng ký ở chi tiết một hoạt động đã tạo (dùng danh sách thi đấu dự kiến theo thể thức hiện có). RSVP không tự thay roster, chia cặp, xếp trận, đổi lịch trận hoặc tính trình. Quản trị/chủ kèo đối chiếu danh sách có chỗ với roster và dùng chức năng chỉnh/thêm người sẵn có khi thể thức cho phép, trước khi tạo/ghi kết quả.
- Khi xóa hoạt động, link của nó không truy cập được. Lịch sử đăng ký vẫn nằm trong kho state để sao lưu/đối chiếu, không tự dọn dữ liệu mồ côi. Không có chức năng xóa các lịch sử này tự động.

## 4. Nâng cấp GitHub và Netlify cũ
1. Thông báo mọi người tạm dừng nhập liệu, lưu xong và đóng các tab app cũ.
2. Nếu đang dùng v2.19/v2.20: đăng nhập quản trị → Tổng quan → Tải bản sao lưu toàn hệ thống. Kiểm tra file tải về rồi lưu riêng bên ngoài Netlify. Nếu vẫn ở v2.18: theo hướng dẫn sao lưu v2.19 kèm theo, xuất JSON Tổng quan, JSON Thu/Chi riêng và các phương án sân; sao lưu trực tiếp state/fund/court và ảnh trong Blobs khi cần.
3. Thử gói mới trên một site Netlify **riêng** với dữ liệu thử, không dùng dữ liệu thật để thử ghi trên Deploy Preview dùng chung site production.
4. Giải nén ZIP, đưa toàn bộ nội dung vào đúng repo GitHub cũ và nhánh đang deploy. Giữ cấu trúc public/, netlify/functions/, netlify/lib/, package.json, package-lock.json, netlify.toml. Không chỉ thay index.html. Có thêm API /api/rsvp; cả sáu functions phải được triển khai.
5. Giữ nguyên site, đường link Netlify, kho p5am/p5am-img/p5am-backup và biến ADMIN_PASSWORD, TREASURER_PASSWORD, HOST_PASSWORD; không đổi thứ tự chủ kèo. Không cần thêm biến bí mật nào mới. Không đưa bản sao lưu hoặc mật khẩu, link riêng vào GitHub.
6. Đợi Netlify deploy thành công (Node 22, @netlify/blobs 10.7.13). Tải lại app trên các thiết bị, cuối trang phải hiện v2.21, kiểm tra thành viên, quỹ, giải đấu, ảnh và chức năng đăng nhập.
7. V2.21 thêm dữ liệu đăng ký vào cùng kho state, tự tạo khi cấu hình hoạt động đầu tiên; không cần chuyển đổi thủ công. API state từ chối các phiên bản dưới v2.21 (HTTP 426) để tránh bản cũ ghi đè lịch. Quỹ vẫn tương thích client v2.19–v2.21; khuyến nghị tất cả tải v2.21.
8. Nếu dữ liệu hiện có hiển thị đủ, không nhập lại JSON. Xuất bản sao lưu đầy đủ mới rồi lưu ngoài Netlify. Không xóa kho hoặc site để sửa lỗi.

## 5. Sao lưu và khôi phục
- Sao lưu toàn hệ thống v2.21 có định dạng 5am-full-2.21: thành viên, hoạt động, các kho cũ, ảnh và lịch sử đăng ký gồm sức chứa, trạng thái/phản hồi, thứ tự, thời điểm. Không kèm link riêng hoặc bản băm token. Dữ liệu đăng ký được đọc cùng revision state; nếu có thay đổi trong quá trình tải, app yêu cầu thử lại.
- Vẫn đọc backup 5am-full-2.19 của các bản v2.19/v2.20. Nếu bản cũ không có dữ liệu đăng ký, server giữ các lịch sử đăng ký hiện có; khi khôi phục bất kỳ bản nào, các đăng ký được đóng và link cũ bị thu hồi để tránh nhận cho sự kiện phục hồi nhầm. Quản trị cần kiểm tra rồi mở/cấp lại link nếu còn đủ điều kiện.
- Sao lưu theo ngày trước ghi vẫn áp dụng; snapshot state tải qua app được loại bỏ hash token. Không dùng file sao lưu raw chứa dữ liệu bí mật để chia sẻ. Dữ liệu đăng ký không hiện trong JSON cơ bản vì riêng tư; ưu tiên bản đầy đủ.
- Khôi phục cần xác nhận KHOIPHUC và tạo bản sao lưu trước. Như v2.19, nhiều kho không ghi nguyên tử cùng nhau; khôi phục khi không ai chỉnh sửa. Không sửa dữ liệu trực tiếp trong kho trừ khi hiểu rõ hậu quả.
- Quay về v2.20 không được khuyến nghị sau khi đã mở đăng ký, vì mã cũ không hiểu dữ liệu mới. Nếu phải xử lý sự cố, ngừng mọi ghi và sao lưu v2.21 trước; không nhập lại backup cũ tùy tiện.

## 6. Kiểm thử và giới hạn
- 42/42 kiểm thử tự động đạt: 29 kiểm thử kế thừa (đã cập nhật kỳ vọng tương thích API state), 13 kiểm thử đăng ký, đồng thời, giới hạn chỗ, danh sách chờ, link riêng/thu hồi, phân quyền, sao lưu và luồng kế hoạch/điểm danh. Logic frontend chạy trong môi trường mô phỏng DOM, backend dùng Blobs giả lập có ETag và một kiểm tra SDK thực qua HTTP giả lập. 
- Chưa triển khai Netlify thật; chưa thử luồng link trong Zalo, Android/iPhone hoặc ứng dụng lịch thật. Cần kiểm tra ít nhất hai thiết bị đồng thời trong site thử: tạo buổi tập, cấp ba link, chỉ 1 chỗ, hai người đăng ký gần nhau, hủy người có chỗ, kiểm tra người chờ lên chỗ, bắt đầu tập, điểm danh và sao lưu/khôi phục.
- Chưa có tài khoản cá nhân, xác minh người sở hữu link, phát tin tự động hay hệ thống chống lạm dụng toàn diện. Link bearer cần bảo mật như mã truy cập. Giữ mật khẩu vai trò đủ mạnh và khác nhau.
- Bản gốc v2.18, v2.19, v2.20 được giữ nguyên. Em chưa đổi website, repo hoặc dữ liệu đang chạy.
