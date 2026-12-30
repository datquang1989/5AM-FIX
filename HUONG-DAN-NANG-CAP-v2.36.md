# 5 A.M Pickleball Team v2.36

**30/12/2026 · Tên đăng nhập ngắn, tài khoản khách mời và xuất Excel**

## Cấp tài khoản

Vào **Quản trị → Tài khoản thành viên & khách**. Dùng bộ lọc **Tất cả**, **Thành viên** hoặc **Khách mời**. Tìm theo tên hay mã, chọn **Cấp tài khoản** rồi **Sao chép để gửi Zalo**. Chỉ gửi riêng cho người nhận. Người đăng nhập lần đầu phải đổi mật khẩu tạm trong vòng 7 ngày.

| Hồ sơ | Ví dụ tên đăng nhập |
|---|---|
| Thành viên nam | TV-M01, TV-M02 |
| Thành viên nữ | TV-F01, TV-F02 |
| Khách nam | KH-M01, KH-M02 |
| Khách nữ | KM-F01, KM-F02 |

- Mỗi nhóm có dãy số riêng, qua 99 sẽ lên 100. Mã gắn với hồ sơ, giữ nguyên khi đổi tên, sắp xếp danh sách hoặc cấp lại mật khẩu. Các mã đã dùng được giữ chỗ nên có thể có số bị bỏ qua.
- Tên đăng nhập hiện sẵn kể cả khi chưa cấp mật khẩu. Hồ sơ tạm nghỉ vẫn có tên trong Excel và không thể đăng nhập. Hồ sơ cũ thiếu giới tính dùng tạm TV-U hoặc KM-U. Hãy bổ sung giới tính trong hồ sơ rồi tải lại danh sách để nhận mã đúng nhóm.
- Người đã có tài khoản từ v2.35 vẫn đăng nhập bằng mã cũ hoặc mã mới với mật khẩu hiện tại. Không cần cấp lại hàng loạt. **Cấp lại** sẽ thay mật khẩu và đăng xuất các phiên cũ.
- Nếu đổi giữa khách và thành viên, Admin cần cấp lại tài khoản để áp dụng quyền mới. Nếu chỉ sửa giới tính, kiểm tra lại tên đăng nhập trong danh sách sau khi lưu.
- Để thêm khách mới, tạo hồ sơ khách trong Team hoặc thêm khách từ phần quản lý sự kiện. Việc tạo hồ sơ không tự cấp mật khẩu.

## Phạm vi tài khoản khách

Khách vào cùng đường dẫn **Đăng nhập thành viên / khách**, sau đó có bốn mục.

| Mục | Chức năng |
|---|---|
| Đăng ký | Tự đăng ký, vào hàng chờ, xem trạng thái hoặc hủy khi hoạt động còn mở đăng ký chung |
| Lịch | Xem lịch công khai và hoạt động đang diễn ra |
| Kết quả | Xem kết quả công khai theo sự kiện |
| Xếp hạng | Chọn đánh đôi hoặc đánh đơn, xem xếp hạng nam và nữ |

Khách không được truy cập quỹ, danh bạ nội bộ, tin nội bộ, đăng ký thách đấu hoặc trang quản trị. Tên người chơi vẫn có thể xuất hiện trong kết quả và bảng xếp hạng công khai. Khách dùng chung số chỗ và thứ tự chờ với thành viên. Các sự kiện **đã mở đăng ký chung** cũng nhận khách có tài khoản sau khi nâng cấp. Hoạt động đóng đăng ký hoặc chỉ dùng lời mời riêng không tự mở thêm.

## Xuất Excel

1. Cấp các tài khoản cần gửi. Giữ cửa sổ quản lý đang mở.
2. Kéo xuống **Xuất tài khoản Excel**. Tích **Kèm mật khẩu tạm vừa cấp** nếu cần và kiểm tra số lượng trong ngoặc.
3. Bấm **Xuất Excel tài khoản (.xlsx)**. File luôn gồm tất cả thành viên và khách mời, không phụ thuộc bộ lọc đang dùng. Có thể lọc ngay trong Excel theo nhóm, giới tính, trạng thái và lần cấp gần nhất.

Cột mật khẩu chỉ có giá trị khi Admin chọn kèm và mật khẩu tạm vừa cấp vẫn đang chờ đổi, còn trong bộ nhớ của cửa sổ quản lý hiện tại. Thời gian giữ tối đa là 15 phút. Đóng cửa sổ quản lý hoặc tải lại trang sẽ xóa bản tạm này. Mật khẩu cá nhân đã đổi không thể xuất. Không gửi cả file vào nhóm Zalo. Xóa bản chứa mật khẩu sau khi bàn giao.

## Thử và triển khai

- **Thử trên máy** bằng cách mở 5AM-v2.36-demo.html. Chọn **Thử tài khoản khách**. Tải lại trang, chọn **Thử quản trị → Tài khoản thành viên (thử) → Khách mời** để xem danh sách và thử xuất Excel. Dữ liệu mẫu được đặt lại khi tải lại trang.
- **Triển khai** bằng cách sao lưu dữ liệu, giữ commit cũ, giải nén 5AM-v2.36.zip vào thư mục gốc của kho GitHub đang nối với Netlify. Cập nhật cả public, netlify và các tệp dự án. Giữ nguyên site, biến môi trường và các kho Blobs hiện tại, đặc biệt p5am-auth22. Không dùng bản demo để triển khai.
- Sau khi triển khai, tải mới trang bằng tài khoản Admin rồi mở danh sách tài khoản để tạo và đối chiếu bảng mã. Kiểm tra một tài khoản cũ, một khách mẫu và file Excel trước khi bàn giao. Bản sao lưu dữ liệu Team không chứa mật khẩu hay bảng tên đăng nhập riêng. Không nhập lại dữ liệu hoặc khôi phục bản sao lưu chỉ để nâng phiên bản.
- Nếu quay về mã cũ, các mã ngắn mới và tài khoản khách cần v2.36 để đăng nhập. Triển khai lại v2.36 để tiếp tục dùng những chức năng này.
