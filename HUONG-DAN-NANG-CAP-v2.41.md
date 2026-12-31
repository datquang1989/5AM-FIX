# 5 A.M Pickleball Team · v2.41

**Ngày 31/12/2026 · Nâng cấp từ v2.18 trên cùng site Netlify**

Điểm quan trọng nhất là giữ nguyên kho dữ liệu của site. Sau khi cập nhật mã nguồn, nếu các số liệu vẫn khớp, hãy bỏ qua thao tác khôi phục. Nhập JSON là thao tác thay thế dữ liệu.

## 1. Trước khi nâng cấp

- [ ] Chọn khoảng thời gian không thi đấu. Nhờ quản trị, Chủ kèo và thủ quỹ lưu xong rồi tạm ngừng nhập. Đóng các tab cũ.
- [ ] Tải JSON từ **Tổng quan** và JSON riêng từ **Thu/Chi** trên site đang chạy. Ghi lại số hồ sơ, hoạt động, kèo, số giao dịch, số dư, đơn giá chai và giao dịch gần nhất. Kiểm tra cả tháng liền trước.
- [ ] Giữ bản riêng của ảnh gốc, nhật ký bóng, danh sách sân và các phương án sân có thể xuất. JSON cơ bản v2.18 có thể thiếu các phần này. Hai bản xuất có giao dịch trùng nhau, không cộng hai sổ.
- [ ] Ghi lại bản triển khai v2.18 và mã commit tương ứng. Giữ nguyên cấu hình hiện tại, đặc biệt thứ tự các mật khẩu Chủ kèo vì quyền sở hữu gắn theo vị trí. Bảo quản thông tin đăng nhập riêng.
- [ ] Giải nén ZIP. Mở `public/index.html` để thử trên máy riêng. Vào **Tổng quan → Sao lưu dữ liệu**, chọn file hoặc dán JSON, bấm **Kiểm tra JSON đã dán**. Xem **So sánh trước khi khôi phục**. Trên máy trống, cột “Đang mở” có thể bằng 0.
- [ ] Thử trên site thử nghiệm có kho dữ liệu riêng với hồ sơ giả, tài khoản thử và hai điện thoại. Kiểm tra đăng nhập, đăng ký cùng lúc, phản hồi thách đấu, nhập tỷ số và đọc lại sau khi tải trang. Giữ file JSON nội bộ ngoài thư mục công khai.

## 2. Cập nhật mã nguồn

1. Dùng kho GitHub và site Netlify cũ. Cập nhật đồng bộ `public/`, `netlify/`, `netlify.toml`, `package.json` và `package-lock.json`. Gói có cả kiểm thử và tài liệu. Không chỉ thay `index.html`. Không đưa báo cáo riêng, HTML demo, file Excel tài khoản hay dữ liệu Team vào kho mã.
2. Giữ nguyên cấu trúc gốc. Thư mục xuất bản là `public`, hàm máy chủ ở `netlify/functions`, mã dùng chung trong `netlify/lib`. Cấu hình dùng Node.js 22. Không tạo site mới để thay thế site chính, không xóa kho Blobs.
3. Đợi bản triển khai thành công. Mở lại bằng cửa sổ riêng, kiểm tra phiên bản v2.41 ở chân trang. Yêu cầu các thiết bị tải lại. Nếu app báo sai phiên bản hoặc chờ đồng bộ, dừng ghi và kiểm tra bản triển khai.

## 3. Đối chiếu trên site thật trước khi mở lại

| Ai kiểm tra | Kết quả cần thấy |
| --- | --- |
| Chưa đăng nhập | Xem lịch, kết quả, BXH. Không thấy quỹ, hồ sơ sức khỏe, danh bạ nội bộ hoặc lời mời riêng. |
| Quản trị | Vào Tổng quan → Sao lưu dữ liệu → Kiểm tra số liệu hiện tại. Đếm hồ sơ, hoạt động, kèo, giao dịch. Kiểm tra một giải nhiều vòng, một ảnh, một bảng xếp hạng. |
| Thủ quỹ | So sổ tháng trước và tháng này, đầu kỳ, thu, chi, cuối kỳ, bóng, sân. Đối chiếu giá chai cũ và các khoản nộp dư, thiếu theo từng người. |
| Chủ kèo | Xem đúng sự kiện đã tạo và quyền điều hành. Kiểm tra các kèo đã chốt. |
| Thành viên | Thử trước với 1–2 người. Đổi mật khẩu, vào lại được 10 tab và 7 mục cá nhân, xem đúng lịch của mình. |
| Khách mời | Chỉ xem các mục dành cho khách và đăng ký hoạt động mở. Không có quỹ, danh bạ nội bộ hay thách đấu riêng. |

- [ ] Dùng chức năng **Chọn file JSON để khôi phục** để so sánh nếu cần, sau đó chọn **Bỏ chọn**. Cột thiếu đếm mã đang có nhưng vắng trong file, không so mọi trường. Không bấm xác nhận khi chỉ cần xem.
- [ ] Nếu tất cả khớp, tải **1 file JSON toàn Team** mới trên bản trực tuyến. Kiểm tra lại bằng cách chọn file để xem trước. Lưu bản này ở nơi riêng rồi mới cho phép ghi và cấp tài khoản hàng loạt.
- [ ] Khi kiểm tra số dư, dùng bản vừa xuất sát giờ nâng cấp. Số liệu trong báo cáo kiểm định ngày 30/12 chỉ là mốc đối chiếu lịch sử.

## 4. Khi nào dừng và cách quay lại

**Dừng ghi ngay** nếu hiện Team trống, sai số dư, thiếu ảnh hoặc giao dịch, không đúng quyền, phiên bản không đồng nhất hay đăng nhập thất bại trên nhiều thiết bị. Kiểm tra đúng site, đúng bản triển khai và tháng đang lọc. Ghi lại lỗi, thời điểm và các thay đổi đã phát sinh.

- **Chưa ghi dữ liệu mới** — nếu cần, khôi phục bản triển khai cũ đã ghi nhận ở bước 1. Tải lại trình duyệt và đối chiếu hồ sơ, quỹ, kèo rồi mới mở lại.
- **Đã có dữ liệu mới** — giữ bản sao hiện tại trước. Quay lại mã cũ không hoàn tác dữ liệu. Bản v2.18 có thể bỏ qua trường mới khi lưu. Giữ tạm ngừng ghi, ưu tiên sửa trên mã mới hoặc thử phục hồi trên một bản tách biệt trước khi xử lý site chính.
- **Cần khôi phục thực sự** — chỉ thực hiện bằng quyền quản trị, kiểm tra đúng file và bản dự phòng trước khi gõ `KHOIPHUC`. Các đăng ký đang mở và lời mời sẽ đóng. File cũ có thể thu hồi quyền truy cập đã cấp. Khi đủ điều kiện, file toàn Team cho phép giữ quyền hiện có trên cùng hệ thống. File không chứa mật khẩu hoặc phiên đăng nhập.
- **Khôi phục dừng giữa chừng** — đọc danh sách kho đã ghi. Ảnh, quỹ, sân và dữ liệu chính được xử lý riêng. Không lặp lại thao tác một cách tự động. Giữ bản trước khôi phục và đối chiếu từng kho.
- Khi nhập cục bộ với danh sách hồ sơ khác, app xóa tài khoản, đăng ký và kèo mô phỏng cũ trên máy sau khi xác nhận. Dữ liệu mô phỏng không đồng bộ lên web.

## 5. Kiểm thử lại với mã nguồn

Dùng Node.js 22, chạy `npm ci` rồi `npm test`. Các kiểm thử tự động dùng dữ liệu giả và mô phỏng ghi có điều kiện. Có thể kiểm tra bố cục bổ sung bằng `node tests/layout41.mjs` trong môi trường đã có Playwright cùng Chromium. Dùng biến `CHROMIUM_PATH` nếu cần chọn tệp thực thi trình duyệt. Bài thử chạy với các hàm máy chủ cục bộ và dữ liệu mẫu, không cần tài khoản Team.

Thử file demo riêng để đổi vai. Các con số minh họa trong demo không phải số liệu của site chính.
