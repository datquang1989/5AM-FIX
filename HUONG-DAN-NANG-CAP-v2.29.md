# 5 A.M Pickleball Team v2.29

**30/12/2026 · Lịch và thành tích cá nhân**

## Thử trong một phút

Tải **5AM-v2.29-demo.html** và mở bằng trình duyệt. Chọn **Xem trang Cá nhân** để xem hồ sơ minh họa của Minh Anh. Bấm tên Mini Game đang diễn ra để xem lịch đấu. Bấm **Minh Anh · Cá nhân** để quay lại. Vào **Thành tích → Thách đấu → 30 ngày** để xem ba kèo gần nhất trong khoảng này. Bấm **Phong độ** để giữ bộ lọc và xem phân tích. Bấm **Tất cả → Mọi thời điểm** để đối chiếu toàn bộ 14 kết quả mẫu, trong đó có 9 thắng và 5 thua.

Đây là dữ liệu mẫu được đặt theo ngày mở file. Tải lại trang để bắt đầu lại. Các nút mô phỏng chỉ có trong bản thử. Dữ liệu trên site thật không được kết nối với bản thử này.

## Đường vào trên site

Đăng nhập bằng tài khoản thành viên rồi bấm **Tên thành viên · Cá nhân**. Các mục cá nhân có thêm hàng nút riêng bên dưới 10 tab Team. Trên điện thoại, 10 tab chia thành hai hàng. Chạm thẳng vào tên tab để sang chức năng của Team. Nút **Về Team** quay lại giao diện chung. Quyền sửa dữ liệu vẫn theo loại tài khoản.

| Mục cá nhân | Nội dung |
|---|---|
| Của tôi | Ưu tiên hoạt động đang diễn ra, trận chưa có kết quả, đồng đội, đối thủ, lịch sắp tới, kèo đã ráp và yêu cầu đang chờ. Bên dưới có tổng thành tích, trình đơn, trình đôi và kết quả gần đây. |
| Lịch Team | Xem các hoạt động đang diễn ra và danh sách sắp tới. Lọc theo loại, có chỗ hoặc đang chờ. Đăng ký hoặc hủy theo cài đặt của sự kiện. |
| Kèo của tôi | Đăng ký thách đấu cho chính mình, kiểm tra tiến độ và xem đội hình sau khi Chủ kèo ráp. |
| Thành tích | Chọn loại hoạt động và khoảng thời gian. Mở từng dòng để xem từng trận, người đánh cùng, đối thủ, tỷ số và thứ hạng khi có dữ liệu. |
| Phong độ | Xem chuỗi thắng, 10 kết quả gần nhất, tỷ lệ thắng theo hoạt động và thể thức, 5 đồng đội và 5 đối thủ đánh đôi gặp nhiều nhất, so sánh với kỳ trước. |
| Tài khoản | Xem mã đăng nhập và đổi mật khẩu. |

## Cách đọc kết quả

- Bấm **Tải lại** trong trang cá nhân để cập nhật khi người tổ chức vừa thay đổi lịch hoặc nhập tỷ số. Lịch dựa trên trạng thái sự kiện, danh sách đăng ký và đội hình thực tế. Có chỗ chưa đảm bảo được xếp trận. Trạng thái chờ khác với đã có tên thi đấu.
- Trận Mini Game hoặc Giải đấu đã có kết quả hợp lệ được tính cả khi sự kiện vẫn đang diễn ra. Trận đang chờ tỷ số, buổi tập và lượt điểm danh không làm tăng số trận thi đấu. Tỷ số bên trái là của thành viên đang đăng nhập hoặc đội của thành viên đó.
- Mỗi kèo Thách đấu đã hoàn tất được tính một lần, kể cả 1 chấp 2 và MLP. Với MLP dùng kết quả đội, không cộng lặp từng game. Vì vậy tổng số trận/kèo cá nhân có thể khác số trận tính điểm trình của Team. Cách chấm trình hiện hành được giữ nguyên.
- Thứ hạng cá nhân của sự kiện không chia đội dùng số trận thắng, sau đó so hiệu số. Các vị trí cùng số trận thắng và hiệu số được ghi đồng hạng. Với giải có đội, chỉ hiện hạng khi có kết quả chung cuộc phù hợp. Không suy ra huy chương từ tỷ lệ thắng.
- Thành tích dùng toàn bộ lịch sử thi đấu còn lưu trên hệ thống. Phần điểm danh gần đây dựa trên danh sách tối đa 30 hoạt động gần nhất. Lịch đăng ký của Team giữ mức 60 hoạt động sắp tới. Bảng phong độ đánh đôi không cộng kèo 1 chấp 2 hoặc kết quả đội MLP vào thành tích cặp đôi.
- Bộ lọc 30 hoặc 90 ngày tính cả hôm nay, theo ngày Việt Nam. So sánh tỷ lệ thắng với khoảng thời gian liền trước có cùng số ngày. Khi chọn mọi thời điểm, bảng so sánh dùng 30 ngày gần nhất và 30 ngày trước đó. Nếu thiếu dữ liệu một kỳ, app không kết luận tăng hay giảm.

## Nâng cấp trên GitHub và Netlify cũ

1. Đăng nhập Admin, xuất bản sao lưu đầy đủ và giữ lại commit đang chạy.
2. Giải nén **5AM-v2.29.zip**. Cập nhật nội dung thư mục gốc vào đúng repository và nhánh liên kết với Netlify. Đối chiếu tùy chỉnh riêng. Cần cập nhật đồng bộ public, netlify/functions, netlify/lib, package.json, package-lock.json và netlify.toml. Không dùng file demo thay cho public/index.html.
3. Giữ site, tên miền, biến môi trường và kho Netlify Blobs cũ. Không cần cấp lại tài khoản hoặc nhập lại dữ liệu. Sau khi Netlify triển khai thành công, tải lại và kiểm tra phiên bản v2.29 ở chân trang Team.
4. Dùng tài khoản thành viên đã có kết quả để kiểm tra một trận thắng, một trận thua và một lịch sắp tới. Bấm thử một tab Team khi đang xem Kèo của tôi. Đăng xuất và kiểm tra trang công khai.
5. Khi cần quay lại v2.28, triển khai lại toàn bộ commit trước. Việc đổi mã không tự hoàn tác dữ liệu đã ghi trên site.
