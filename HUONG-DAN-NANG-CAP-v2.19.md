# 5 A.M Pickleball – Hướng dẫn nâng cấp v2.19
**Ngày:** 29/12/2026 • Bản ổn định và an toàn dữ liệu

## 1. Trước khi nâng cấp
- Giữ lại gói 5AM-v2.18.zip và bản deploy đang chạy. Không xóa site Netlify, không tạo lại site chính, không xóa các kho Netlify Blobs.
- Chọn lúc không có ai nhập kết quả, thu chi hoặc đặt sân. Yêu cầu quản trị, thủ quỹ, chủ kèo lưu xong và đóng tab cũ.
- Từ v2.18: quản trị xuất JSON trong Tổng quan; thủ quỹ xuất JSON riêng trong Thu/Chi (kiểm tra có đủ các khoản, bóng và sân); lưu các phương án đặt sân/CSV riêng nếu có. Bản xuất cũ không phải bản sao lưu toàn bộ ảnh và mọi kho. Giữ file trên máy tin cậy.
- Giữ nguyên biến môi trường ADMIN_PASSWORD, TREASURER_PASSWORD, HOST_PASSWORD. Đặc biệt không đảo thứ tự danh sách HOST_PASSWORD vì quyền sở hữu cũ gắn với vị trí h1, h2… Không đưa mật khẩu lên GitHub.
- Nên thử trên site Netlify riêng bằng dữ liệu giả lập, không công khai dữ liệu thật hoặc ảnh sức khỏe.

## 2. Triển khai vào site hiện tại
1. Giải nén 5AM-v2.19.zip. Thay mã nguồn trong repo GitHub đang liên kết với site chính bằng toàn bộ nội dung gói mới, giữ đúng cấu trúc public/, netlify/functions/, netlify/lib/, package.json, package-lock.json, netlify.toml.
2. Commit & push lên nhánh Netlify đang theo dõi hoặc Trigger deploy. Không chỉ tải riêng index.html; phải triển khai cả functions và thư viện. Cấu hình publish là public, functions là netlify/functions, Node 22; thư viện @netlify/blobs được khóa ở 10.7.13.
3. Đợi báo deploy thành công. Kiểm tra 5 API /api/state, /api/fund, /api/court, /api/img, /api/backup. API dành cho quản trị yêu cầu đăng nhập; không cần đổi biến môi trường nếu đã đúng.
4. Mở trang, tải lại mạnh Ctrl+F5 hoặc đóng/mở tab trên điện thoại. Cuối trang phải hiện v2.19. Các client cũ ghi state/quỹ sẽ bị máy chủ từ chối HTTP 426 để tránh mất trường dữ liệu mới.
5. Kiểm tra thành viên, hoạt động, thu chi, lịch sử trình cũ. Tạo bản sao lưu đầy đủ mới trong Tổng quan rồi lưu ngoại tuyến. Không nhập lại JSON ngay sau deploy nếu dữ liệu hiện tại đã đúng.
6. Dữ liệu lưu trên các kho Blobs của site hiện tại; không cần migration thủ công. Gói ZIP không chứa mật khẩu môi trường, dữ liệu thực đang lưu trực tuyến hoặc thư mục node_modules.

## 3. Kiểm tra chấp nhận
Thực hiện trước ở môi trường thử nghiệm; nếu kiểm tra ở site chính, chỉ dùng bản ghi thử đã thống nhất.
- Hai thiết bị đăng nhập: nhập điểm hai trận khác nhau trong cùng hoạt động. Sau khi hai bên báo đã lưu, tải lại và kiểm tra đủ cả hai.
- Hai thiết bị sửa cùng tỷ số khác nhau: thấy cảnh báo xung đột, không tự ghi đè. Xuất bản nháp, tải bản máy chủ, đối chiếu rồi nhập lại có chủ đích.
- Kiểm tra 11–9 hợp lệ, 11–10 không kết thúc với luật cách 2; tỷ số đang dở không cộng trình. Nếu chấm theo luật khác, dùng đúng thể thức đã chọn.
- Thử tạm nghỉ và kích hoạt lại thành viên thử. Lịch sử thi đấu vẫn còn, người tạm nghỉ không xuất hiện trong lựa chọn mới.
- Ghi thử tiền kèo, đổi tên người thử, kiểm tra công nợ không nhân đôi khoản thu qua hai tháng. Đặt giá bóng chung đúng với giá lịch sử đang sử dụng trước khi đổi giá cho kèo mới.
- Thử đăng nhập từng vai trò quản trị/chủ kèo/thủ quỹ; thành viên chỉ xem không được ghi. Kiểm tra mục sức khỏe chỉ có ở dữ liệu tài khoản quản trị/chủ kèo, không ở API công khai.
- Xuất bản sao lưu đầy đủ và thử đọc trên môi trường riêng (không thử khôi phục vào dữ liệu thật nếu không cần).

## 4. Cách dùng mới
### Đồng bộ
- Máy chủ kiểm tra revision và ETag ngay tại thao tác ghi. App gộp thay đổi khác bản ghi; với thay đổi chồng lấn, không đoán dữ liệu nào đúng.
- Khi mất mạng, giữ bản nháp trên thiết bị. Không đóng tab, xóa cache hoặc đổi tài khoản nếu chưa lưu. Kiểm tra trạng thái “Đã lưu”. Nếu xung đột, chọn Xuất bản nháp rồi tải bản máy chủ để đối chiếu. Trình duyệt có giới hạn bộ nhớ, vì vậy bản nháp cục bộ không thay thế sao lưu.
### Chấm trình
- Trận mới/điểm vừa sửa phải đúng điểm kết thúc và luật cách điểm. Không tính trình từ tỷ số dở hoặc sai luật. Không sửa quy tắc của hoạt động đã có kết quả mà chưa xử lý điểm.
- Không tính lại lịch sử cũ theo quy tắc mới một cách tự động. Trận cũ có tỷ số bất thường sẽ được giữ nguyên và cảnh báo; rà soát từng trận trước khi sửa.
- Chức năng điểm ngẫu nhiên để thử chỉ dành cho chạy cục bộ. Chỉnh điểm trận đã kết thúc sẽ mở lại hoạt động để kiểm tra và hoàn tất.
### Thành viên và công nợ
- Tạm nghỉ thay vì xóa lịch sử; có thể kích hoạt lại. BXH đang hoạt động và lựa chọn mới loại người tạm nghỉ.
- Khoản thu kèo được gắn ID người chơi và kèo nếu có thể, khoản cũ chưa chỉ định được phân bổ theo thứ tự nợ cũ trước. Alias hỗ trợ đổi tên; với tên cũ trùng nhau, cần đối chiếu thủ công.
- Giá bóng dùng chung từ máy chủ; kèo mới nhớ mức giá tại thời điểm tạo. Kèo cũ chưa có giá có thể phụ thuộc mức giá mặc định đã cấu hình; hãy xác nhận giá lịch sử trước khi đổi giá mới. Nút “đã báo đóng quỹ” vẫn là đánh dấu thủ công, không xác minh giao dịch ngân hàng.
### Sao lưu và khôi phục
- Quản trị: Tổng quan → Sao lưu đầy đủ để tải JSON gồm thành viên, hoạt động, tin, kèo, quỹ, bóng, sân, phương án tính sân và ảnh được tham chiếu. Dữ liệu sao lưu chứa thông tin nội bộ; bảo quản riêng.
- App lưu một ảnh chụp dữ liệu trước lần ghi đầu tiên của mỗi ngày (giờ Việt Nam) cho từng kho state/quỹ/phương án sân trong kho p5am-backup. Không phải sao lưu tự động ngoài Netlify, không có ảnh chụp mới nếu không phát sinh ghi. Mục “ảnh chụp” cho phép quản trị xem/tải từng kho.
- Khi cần khôi phục, chọn JSON, kiểm tra nội dung, nhập KHOIPHUC để xác nhận. App tải một bản sao lưu trước khôi phục; kiểm tra trình duyệt đã nhận file. Khôi phục ghi qua từng kho riêng và dừng khi gặp lỗi hoặc có sửa đồng thời. Không phải giao dịch nguyên tử liên kho: nếu dừng giữa chừng, đọc phần đã ghi, giữ bản trước khôi phục và đối chiếu, không tự ghi đè.
- Để giữ khả năng khôi phục, khi gỡ ảnh khỏi tin, app không xóa vật lý ảnh ngay. Link ảnh cũ biết chính xác vẫn có thể truy cập; chưa có chức năng dọn ảnh mồ côi theo thời hạn. Nếu có nhu cầu xóa ảnh nhạy cảm vĩnh viễn, cần xử lý có quản trị và hiểu tác động tới bản sao lưu.

## 5. Quay lại khi cần
- Nếu deploy lỗi, không sửa dữ liệu tiếp. Có thể dùng deploy trước đó trên Netlify để phục hồi mã nguồn, nhưng lưu ý v2.18 không hiểu đầy đủ các trường mới và có cơ chế lưu cũ. Nên chỉ quay lại trong tình huống khẩn cấp, tạm ngừng ghi, tải bản sao lưu mới và kiểm tra quỹ/kèo/lịch sử trước khi tiếp tục.
- Không xóa kho Blobs để sửa lỗi. Nếu cần trợ giúp, gửi tình trạng hiển thị và mã lỗi, không gửi mật khẩu, token hoặc bản sao lưu riêng tư vào kênh công cộng.

## 6. Phạm vi kiểm thử
- Kiểm thử tự động logic phía máy chủ và trình duyệt bằng dữ liệu giả; kiểm tra Netlify SDK thật với kết nối HTTP mô phỏng, không gọi site sản xuất.
- Chưa chạy kiểm thử đầu-cuối trên Netlify thực, chưa thử trực tiếp nhiều điện thoại/trình duyệt thật. Vì vậy cần thực hiện mục 3 trước khi đưa vào dùng chính thức.
- Không thay đổi trực tiếp mã nguồn v2.18, site sản xuất, mật khẩu hoặc dữ liệu trực tuyến của Team. Không có cam kết đây là lần kiểm toán an ninh toàn diện. Chưa đổi mô hình đăng nhập mật khẩu chung sang tài khoản cá nhân.
