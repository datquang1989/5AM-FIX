# 5 A.M Pickleball Team — v2.22: Tài khoản thành viên
Cập nhật 29/12/2026 (giờ Việt Nam)

## Mục tiêu
- Cấp tài khoản từ danh sách Thành viên đang có trong máy chủ. Mỗi tài khoản gắn với ID bất biến của hồ sơ; tên Zalo và tên trên app không cần trùng nhau.
- Giữ nguyên tên, điểm trình, trận đấu, điểm danh, quỹ, đăng ký và các kho dữ liệu nghiệp vụ hiện có. Không tự sinh lại hồ sơ.
- Mở một link chung cho mỗi hoạt động. Thành viên đã đăng nhập tự đăng ký/hủy; hệ thống lấy ID từ phiên máy chủ, không từ tên nhập trên form.
- Vẫn giữ đăng nhập Admin, Thủ quỹ, Chủ kèo và link riêng v2.21. Link riêng là bearer link: ai có link đều có thể phản hồi thay người được mời, vì vậy chỉ gửi riêng cho đúng người (hữu ích cho khách mời). Link chung sử dụng tài khoản để xác thực.

## 1. Thử tại máy, chưa cần Netlify
Tải và mở **5AM-v2.22-demo.html** bằng Chrome/Edge (đường dẫn file://). Không dùng bản trong thư mục public để thử với danh sách gốc; public/index.html chủ động không chứa danh sách thành viên nhúng.
1. Bấm nút **Tài khoản thành viên (thử)** ở đầu trang.
2. Tìm tên thành viên đang hoạt động (không phải khách mời); bấm **Cấp tài khoản**. Mã thử dạng THU-m1 (phụ thuộc ID); mật khẩu tạm thử luôn là DEMO-MATKHAU.
3. Chọn **Mô phỏng đăng nhập** hoặc đóng cửa sổ, chọn **Đăng nhập thử**. Nhập đúng mã thử vừa cấp và DEMO-MATKHAU.
4. Lần đầu: đổi mật khẩu thử từ DEMO-MATKHAU thành DEMO-DA-DOI, nhập xác nhận giống nhau. Không nhập mật khẩu cá nhân thật vào bản mô phỏng.
5. Vào Tập luyện, tạo buổi tập hôm nay hoặc tương lai. Mở chi tiết → Mở đăng ký mô phỏng, đặt số chỗ, tích Mở nhận đăng ký và Mở link chung cho thành viên có tài khoản → Lưu cài đặt.
6. Bấm **Mô phỏng link chung**: xem đúng tên thành viên đã đăng nhập, thử đăng ký/hủy. Đăng xuất để thử tài khoản khác. Đóng màn hình thành viên để trở về giao diện quản lý.
7. Kiểm tra danh sách quản lý: phản hồi thử được dùng chung với hàng đợi thử v2.21.1. Khi hết chỗ, người tiếp theo vào chờ. Người hủy sẽ chuyển người chờ đầu tiên lên.
Dữ liệu tài khoản thử lưu riêng ở trình duyệt, chỉ gồm trạng thái, không có mật khẩu thật. Đăng ký thử dùng kho thử riêng. Không tạo URL Netlify thật, không kết nối máy chủ, không điền điểm danh thật. Phiên đăng nhập thử nằm trong bộ nhớ và mất khi tải lại trang. Bản HTML mới có thể không thấy dữ liệu local của file cũ do phạm vi lưu trữ file://; dùng bản sao lưu nếu muốn tái hiện dữ liệu cũ.

## 2. Nâng trên GitHub/Netlify cũ — tránh mất dữ liệu
1. Trên site đang hoạt động v2.21 hoặc v2.21.1: đăng nhập Admin → Tổng quan → Sao lưu dữ liệu → Tải bản sao lưu toàn hệ thống. Giữ file ở nơi riêng.
2. Lưu bản hiện tại của repository (commit/tag dự phòng). Dùng nguyên repository và site Netlify đang sử dụng. Không tạo site mới; không xóa Netlify Blobs.
3. Giải nén **5AM-v2.22.zip**; thay các file trong repo bằng bộ mới, giữ lịch sử Git. Quan trọng: phải có đủ thư mục public, netlify/functions, netlify/lib, netlify.toml, package.json và package-lock.json. Không chỉ đưa HTML lên Netlify.
4. Giữ nguyên các biến môi trường ADMIN_PASSWORD, TREASURER_PASSWORD, HOST_PASSWORD hiện có (nếu sử dụng). Không đưa các mật khẩu vào Git. Không cần thêm biến môi trường cho tài khoản thành viên.
5. Commit/push, kiểm tra deploy Netlify thành công. Đường dẫn web cũ không cần đổi.
6. Mở bằng HTTPS ở cửa sổ ẩn danh: phải thấy trang chọn đăng nhập thành viên hoặc Admin/Thủ quỹ/Chủ kèo; không còn chế độ xem toàn bộ Team không đăng nhập. Đăng nhập Admin bằng mật khẩu cũ, kiểm tra số lượng thành viên/sự kiện/quỹ. Nếu dữ liệu thiếu, dừng thao tác và kiểm tra đúng site/kho dữ liệu trước khi khôi phục. Trên site cũ đúng kho dữ liệu không cần nhập lại backup.
7. Cấp thử MỘT tài khoản, đăng nhập trên điện thoại/ẩn danh, đổi mật khẩu, kiểm tra tài khoản đúng tên hồ sơ. Tạo một hoạt động thử, bật link chung và thử thêm tài khoản thứ hai. Kiểm tra đăng ký, hủy, danh sách chờ, khóa/cấp lại.
8. Sau khi đạt, cấp lần lượt cho các thành viên. Gửi thông tin riêng một lần. Không chia sẻ mật khẩu tạm vào nhóm Zalo.

**Lưu ý:** Public/index.html đã bỏ danh sách mẫu cũ để không công khai danh sách thành viên từ mã nguồn trang. Site mới chưa có state cần Admin nhập bản sao lưu dữ liệu của Team. Site cũ giữ nguyên Netlify Blobs nên lấy dữ liệu trên máy chủ như trước. Không tải file demo riêng lên thư mục public.

## 3. Cấp tài khoản thật
- Admin đăng nhập như cũ → bấm Tài khoản thành viên.
- Danh sách lấy trực tiếp từ hồ sơ đang có. Tìm theo tên hoặc mã đăng nhập. Không tạo tài khoản mới bằng tên Zalo.
- Bấm Cấp tài khoản → mã duy nhất TV-M1, TV-M2... với ID cũ dạng m1/m2, hoặc TV-<mã chữ/số> với ID mới. Mật khẩu tạm ngẫu nhiên chỉ hiển thị một lần, hết hạn sau 7 ngày.
- Sao chép thông tin → gửi riêng cho thành viên. Nút Đã gửi · ẩn mật khẩu xóa hiển thị. Nếu quên mật khẩu, Admin bấm Cấp lại; mật khẩu và mọi phiên cũ bị vô hiệu. Khóa tài khoản cũng vô hiệu phiên cũ. Khách mời và thành viên tạm nghỉ không được cấp/đăng nhập.
- Thành viên dùng mã đăng nhập trên link chính thức + mật khẩu tạm, bắt buộc đổi sang mật khẩu từ 12–128 ký tự. Phiên trình duyệt được ghi nhớ tối đa 14 ngày (không đảm bảo Zalo và Chrome dùng chung phiên); đổi mật khẩu hoặc cấp lại sẽ đăng xuất thiết bị cũ. Ứng dụng không dùng OTP Zalo, số điện thoại hoặc tên Zalo làm bằng chứng danh tính.
- Bản đầu chưa hỗ trợ tự cấp tài khoản, email khôi phục, cấp hàng loạt, hay quyền Admin/Thủ quỹ/Chủ kèo từ tài khoản cá nhân. Giữ quyền nghiệp vụ cũ để tránh mở nhầm quyền. Thành viên có lịch sắp tới, trạng thái đăng ký và lịch sử hoạt động của chính mình; thống kê trình chi tiết, công nợ cá nhân, thông báo và thách đấu cá nhân nằm ở các bản nâng tiếp.

## 4. Một link đăng ký cho cả nhóm
1. Admin hoặc Chủ kèo có quyền hoạt động mở chi tiết sự kiện sắp diễn ra → Mở quản lý đăng ký.
2. Nhập số chỗ, tích Mở nhận đăng ký và **Mở link chung cho thành viên có tài khoản**, lưu.
   - Hoạt động v2.21 cũ đang chỉ mở link riêng không tự chuyển sang link chung; phải bật rõ ràng.
   - Hoạt động mới mặc định chọn link chung trên form, nhưng chỉ kích hoạt sau khi Lưu cài đặt.
3. Bấm **Tạo / sao chép link chung**. Gửi đúng link này vào nhóm Zalo.
4. Thành viên mở link → nếu đã ghi nhớ phiên thì thấy ngay hoạt động và tên của mình, nếu chưa thì đăng nhập; lần đầu cần đổi mật khẩu.
5. Chọn Đăng ký tham gia hoặc Không tham gia/Hủy đăng ký.
6. Quản trị xem số có chỗ/chờ/từ chối trong danh sách đăng ký đã có sẵn. Link chung và link riêng dùng cùng danh sách và quy tắc FIFO; một ID chỉ có một phản hồi. Việc đăng ký không đồng nghĩa có mặt hoặc được xếp trận.
7. Nút Mở link chung có thể tắt riêng mà giữ link mời cá nhân; bỏ Mở nhận đăng ký đóng cả hai. Hoạt động đã bắt đầu, khóa hoặc quá ngày không nhận phản hồi mới.
Link chung chỉ chứa ID hoạt động, không chứa mật khẩu hay mã cá nhân. Thành viên phải có phiên hợp lệ và hoạt động thực sự được cho phép đăng ký chung.

## 5. Dữ liệu, bảo mật, sao lưu
- Tiếp tục dùng kho Blobs p5am/state, fund, court, ảnh và RSVP cũ. Tài khoản tách tại kho p5am-auth22, mỗi tài khoản gắn với ID thành viên và phiên bản hồ sơ.
- Mật khẩu lưu dưới dạng scrypt với salt ngẫu nhiên, không lưu rõ mật khẩu. Token phiên ngẫu nhiên chỉ lưu dạng hash trên máy chủ; cookie Secure, HttpOnly, SameSite=Strict, giới hạn thời hạn và số phiên. Đăng nhập có giới hạn 5 lần sai trong 15 phút cho tài khoản hợp lệ. Giới hạn này không phải giải pháp chống tấn công phân tán toàn diện.
- Yêu cầu đăng ký kiểm tra tài khoản và trạng thái thành viên ở máy chủ. Không nhận memberId do người đăng ký yêu cầu tự đặt. Cập nhật danh sách bằng ETag/CAS của Netlify Blobs để tránh vượt số chỗ khi nhiều người cùng đăng ký.
- API state và fund đầy đủ nay yêu cầu mật khẩu vai trò cũ; không còn đọc công khai như v2.21. Thành viên chỉ gọi API riêng giới hạn dữ liệu. Ảnh thông báo theo URL ảnh cũ vẫn dùng cơ chế cũ; đừng coi URL ảnh là kho tài liệu mật.
- Tài khoản, hash mật khẩu, phiên đăng nhập không xuất ra JSON sao lưu nghiệp vụ. Cập nhật code trên SITE CŨ cùng kho thì tài khoản giữ nguyên. Khôi phục state từ backup chủ động vô hiệu toàn bộ tài khoản cũ và đóng đăng ký chung/riêng; sau đó Admin phải cấp lại tài khoản bằng danh sách được khôi phục. Điều này tránh gắn nhầm quyền nếu bản khôi phục có tập ID khác.
- Bản v2.22 là nền tảng tài khoản, chưa phải kiểm toán bảo mật độc lập. Không triển khai đại trà trước khi thử ẩn danh và điện thoại. Dữ liệu từng công khai/cached trên trình duyệt trước v2.22 không thể thu hồi từ xa; dự phòng bản nháp quản trị vẫn lưu trên thiết bị quản trị. Sử dụng thiết bị tin cậy.
- Nếu rollback về v2.21, API cũ sẽ lại cho xem dữ liệu công khai. Không xóa kho p5am-auth22; quay lại v2.22 sau khi kiểm tra lại tính tương thích. Không đưa mật khẩu tạm vào backup hoặc nhật ký chung.

## 6. Kiểm thử
Chạy npm ci và npm test trên máy phát triển. Bộ test dùng mô hình Netlify Blobs với CAS/ETag, kiểm thử SDK có điều kiện ghi, DOM mô phỏng, mã tài khoản, đổi mật khẩu, khóa/reset, khôi phục, giới hạn đăng nhập, đăng ký cùng lúc, danh sách chờ, truy cập API sai quyền và cách ly dữ liệu mô phỏng. Không dùng tài khoản thật trong test. Cần kiểm tra thực tế trên site riêng hoặc Netlify cũ bằng một hoạt động thử và hai tài khoản trước khi cấp đại trà.
