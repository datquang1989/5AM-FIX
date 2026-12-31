# 5 A.M Pickleball Team · v2.42

**Một tài khoản, nhiều vai trò** · 31/12/2026 · Dành cho 5AM LAB đang chạy v2.41

## Đưa bản mới lên LAB

1. Kiểm tra đúng tên kho GitHub, dự án Netlify và đường dẫn LAB. Giữ nguyên dự án LIVE v2.18. Trên LAB, lưu xong thay đổi, tải bản JSON Team và ghi lại phiên bản đang triển khai.
2. Giải nén `5AM-v2.42.zip`. Cập nhật các thư mục `public/`, `netlify/` và các tệp ở thư mục gốc vào kho LAB hiện tại. Giữ `netlify.toml` và `package.json` ngay ở gốc. Đưa cả giao diện và mã máy chủ vào cùng một lần cập nhật. Không đưa bản JSON nội bộ, tệp mật khẩu hoặc Excel tài khoản lên GitHub.
3. Giữ nguyên cấu hình, biến môi trường và thứ tự các mã Chủ kèo cũ của LAB. Gửi thay đổi lên nhánh mà dự án LAB đang triển khai. Sau khi triển khai thành công, mở lại link LAB. Người dùng đăng nhập lại một lần do phạm vi phiên đăng nhập đã đổi.
4. Nếu dùng đúng kho dữ liệu LAB hiện có thì bỏ qua bước nhập JSON. Bản này không đồng bộ dữ liệu với LIVE. Tính năng phân quyền cần chạy qua các hàm Netlify trên web. Mở riêng `public/index.html` chỉ có mô phỏng cục bộ cũ.

## Cấp quyền cho chính anh

1. Đăng nhập quản lý bằng mật khẩu **Admin gốc** của LAB.
2. Vào **Tài khoản thành viên & khách**. Tìm đúng hồ sơ theo tên và mã TV. Nếu chưa có tài khoản, bấm **Cấp tài khoản**. Người đã có tài khoản giữ nguyên mã và mật khẩu.
3. Bấm **Phân quyền** ngay cạnh tên. Cũng có thể mở **Phân quyền** từ đầu trang rồi chọn người trong danh sách.
4. Giữ **Thành viên**. Đánh dấu thêm từng vai cần dùng. Nếu anh quản lý Team và thường xuyên tổ chức sự kiện, chọn **Quản trị** và **Chủ kèo**. Chỉ thêm **Thủ quỹ** nếu anh muốn làm việc riêng ở giao diện quỹ.
5. Với vai Chủ kèo, mặc định dùng mã riêng ổn định theo hồ sơ. Nếu người này đã có sự kiện cần quản lý, chọn đúng mã cũ, chẳng hạn h1 tương ứng vị trí thứ nhất trong danh sách mật khẩu Chủ kèo. Mỗi mã cũ chỉ gắn được với một tài khoản cá nhân cùng lúc. Không thay đổi thứ tự danh sách mật khẩu cũ.
6. Bấm **Lưu quyền**, kiểm tra tên và vai trò trên thông báo rồi xác nhận. Đợi dòng **Đã lưu quyền**. Thoát Admin gốc.
7. Chọn **Đăng nhập thành viên** bằng mã TV hiện có. Nếu vừa nhận tài khoản mới, hoàn tất đổi mật khẩu lần đầu. Tại trang Team hoặc trang cá nhân, bấm **Đổi vai** và chọn vai cần làm việc. App nạp lại giao diện, giữ phiên đăng nhập. Khi đang quản lý, bấm **Đổi vai → Thành viên** để về lịch cá nhân.

## Ai được làm gì

| Vai trò | Công việc |
| --- | --- |
| Thành viên | Dùng giao diện Team và trang cá nhân, đăng ký hoạt động, nhận lời mời, thách đấu. |
| Chủ kèo | Tổ chức Mini Game và giải đấu, xử lý đăng ký, ráp kèo. Quyền sửa kèo theo người phụ trách. |
| Thủ quỹ | Ghi thu chi, làm việc với quỹ và phương án tiền sân. |
| Quản trị cá nhân | Quản lý dữ liệu Team, tài khoản thông thường, phân quyền Chủ kèo và Thủ quỹ, sao lưu. |
| Admin gốc | Cấp hoặc thu hồi quyền Quản trị, quản lý tài khoản quản trị, khôi phục khi cần đặt lại toàn bộ tài khoản. |
| Khách mời | Xem lịch, kết quả, xếp hạng và tự đăng ký hoạt động mở. Không được cấp vai trò quản lý. |

Một thời điểm dùng một vai trong mỗi tab. Lưu xong các thay đổi trước khi chuyển vai. Người chỉ có vai Thành viên không thấy nút Đổi vai. Khi vừa được cấp quyền có thể bấm **Tải lại** ở giao diện Team.

## Thu hồi và bàn giao

- Mở **Phân quyền**, chọn người, bỏ dấu chọn vai cần thu hồi và bấm **Lưu quyền**. Quyền được kiểm tra lại ở máy chủ cho từng yêu cầu. Màn hình đã mở có thể cần tải lại để cập nhật.
- **Khóa** tài khoản chấm dứt quyền truy cập cá nhân. **Cấp lại** mật khẩu tạm vô hiệu phiên cũ và quyền bổ sung. Phân quyền lại sau khi cấp lại. Người tự đổi mật khẩu cá nhân vẫn giữ vai trò.
- Mã Chủ kèo chỉ xác định nhóm kèo được quản lý. Đổi từ mã riêng sang h1 hoặc ngược lại sẽ thay đổi nhóm kèo mà người đó có thể sửa. Các sự kiện cũ vẫn giữ mã người phụ trách ban đầu.
- Các mật khẩu quản lý dùng chung của phiên bản trước vẫn có hiệu lực riêng. Khi bàn giao, nếu người cũ biết mật khẩu dùng chung, cần đổi mật khẩu đó trong cấu hình LAB và giữ đúng vị trí Chủ kèo. Thu hồi quyền cá nhân chỉ tác động đến tài khoản cá nhân.
- **Phân quyền → Nhật ký** hiển thị tối đa 100 thay đổi phân quyền gần nhất và 150 thao tác quản lý được ghi gần nhất, gồm cấp hoặc khóa tài khoản và các lần lưu từ vai cá nhân. Nhật ký thao tác có thể thiếu mục nếu dịch vụ ghi nhật ký gặp lỗi. Nhật ký không lưu mật khẩu và không thay cho bản sao lưu.
- Vai trò và nhật ký nằm riêng trên site. JSON Team không mang theo quyền, phiên hay mật khẩu. Khi chuyển sang site mới hoặc khôi phục kèm đặt lại tài khoản, cần cấp quyền lại. Nếu cần quay về bản trước, triển khai lại mã v2.41 trên LAB. Dữ liệu đã nhập không tự quay về thời điểm trước đó.
