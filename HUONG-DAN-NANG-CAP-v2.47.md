# 5 A.M Pickleball Team · v2.47

**Trang chủ, hồ sơ VĐV và lịch thi đấu trên điện thoại**  
5AM LAB · 31/12/2026

## Xem thử trước khi triển khai

Mở **5AM-Xem-truoc-v2.47.html** bằng trình duyệt. Chọn **Trước đăng nhập** hoặc **Thành viên**. Máy tính đặt hai giao diện sáng và tối cạnh nhau. Trên điện thoại, chuyển bằng nút Sáng và Tối.

Đây là bản xem bố cục với dữ liệu minh họa. Có thể cuộn màn hình, cuộn thanh tab và thử ảnh bìa. Các nút nghiệp vụ được tắt. Tệp này chạy riêng, không cần đăng nhập hoặc kết nối đến dữ liệu Team. Khi cần thực hiện đăng ký hoặc đổi vai, dùng site LAB đã triển khai.

## Trong ứng dụng

| Khu vực | Thao tác |
| --- | --- |
| Trang công khai | Xem hoạt động đang diễn ra hoặc sắp tới. Chọn **Xem lịch hoạt động** để xuống lịch, kết quả và xếp hạng. |
| Thành viên → Tổng quan | Xem trình đơn, trình đôi, tỷ lệ thắng và số trận/kèo. Bấm **Phong độ** để mở phân tích cá nhân. |
| Trận tiếp theo | Xem ngày, giờ Việt Nam, sân, vòng, trạng thái dự kiến hoặc đã chốt. Chạm vào thẻ để mở lịch cá nhân theo sân. |
| Hoạt động đang mở đăng ký | Xem thể thức, số chỗ, người chờ và tỷ lệ lấp đầy. Chọn đăng ký, vào danh sách chờ hoặc hủy theo trạng thái của mình. |
| Thanh phía trên | Vuốt ngang hoặc bấm mũi tên để xem đủ 10 tab Team khi dùng tài khoản thành viên. Mũi tên vòng tròn tải lại dữ liệu. Mũi tên ra khỏi cửa đăng xuất. |

Mini Game dùng màu xanh dương, giải đấu dùng màu hổ phách, tập luyện dùng xanh ngọc và thách đấu dùng sắc hồng. Mỗi loại có nhãn riêng. Giao diện sáng và tối theo cài đặt thiết bị.

### Cách đọc lịch cá nhân

- Thẻ ưu tiên khung giờ đang diễn ra theo lịch, sau đó đến trận chưa ghi kết quả gần nhất có giờ và sân. Nếu hai trận trùng thời gian, thẻ báo **Trùng giờ**. Hãy mở lịch để đối chiếu và liên hệ Chủ kèo.
- Khi chưa có trận được xếp, thẻ có thể hiện kèo hoặc hoạt động đã có chỗ. Đăng ký chờ chưa phải suất chính thức. Nếu chưa có lịch phù hợp, thẻ dẫn đến Lịch Team.
- Trong lúc mở Tổng quan, app kiểm tra lại mốc giờ khoảng 15 giây một lần bằng dữ liệu đã tải. Dùng **Tải lại** để lấy thay đổi mới từ Chủ kèo. Đăng ký, ghi điểm và ghi sổ vẫn cần mạng.
- Vai trò và quyền giữ như v2.46. Khách mời chỉ thấy các chức năng dành cho khách, không có sổ quỹ hay danh bạ Team.

## Dùng ảnh thật của Team

Gói mặc định dùng ảnh vận động viên minh họa do AI tạo. Để đổi ảnh, chọn ảnh được phép công bố rộng rãi. Ảnh bìa nằm trong thư mục công khai, ai có đường dẫn đều có thể xem.

1. Mở **5AM-Xem-truoc-v2.47.html** và mở **Thử ảnh bìa của Team** bên dưới phần xem trước.
2. Chọn ảnh JPG, PNG hoặc WebP nằm ngang. Ưu tiên chủ thể ở bên phải để phần tiêu đề bên trái dễ đọc. Kéo thanh ngang, dọc và phóng để chỉnh khung. Kiểm tra lại ở cả hai chế độ màu.
3. Chọn **Tải ảnh WebP**. Công cụ tạo tệp **team-cover.webp** kích thước 1600 × 900 px tại máy. Nếu trình duyệt chưa hỗ trợ xuất WebP, dùng Chrome trên máy tính.
4. Thay tệp **public/team-cover.webp** trong kho LAB rồi triển khai. Chọn ảnh trong tệp xem trước chưa thay ảnh trên website. Không cần sửa mã hoặc nhập lại JSON.

## Cập nhật từ v2.46 lên v2.47

1. Xác nhận đúng kho GitHub và site Netlify LAB, tách biệt site v2.18 đang vận hành. Sao lưu dữ liệu LAB tại Tổng quan, lưu tệp riêng và ghi lại bản triển khai trước khi nâng cấp.
2. Giải nén **5AM-v2.47.zip**. Đưa nội dung vào gốc kho LAB, cùng cấp với **netlify.toml**. Giữ nguyên cấu trúc **public/**, **netlify/**, tệp cấu hình và các tệp package. Không đưa bản sao lưu, tệp cấp tài khoản hay bí mật lên kho.
3. Dùng lại site, kho dữ liệu và biến môi trường của LAB. Thư mục xuất bản là **public**, thư mục hàm là **netlify/functions**, Node.js 22. Tệp xem trước nằm ngoài public và không cần đưa vào site.
4. Khi Netlify hoàn thành, truy cập tên miền HTTPS của LAB. Trên app đã cài, lưu dữ liệu đang nhập rồi chọn **Ứng dụng → Kiểm tra cập nhật**. Nếu có bản mới, chọn **Cập nhật và mở lại**. Kiểm tra số phiên bản v2.47.
5. Kiểm tra lịch công khai, một tài khoản thành viên, một tài khoản khách, chuyển vai và đối chiếu Thu/Chi, kèo đấu. Khi dùng cùng kho dữ liệu LAB, không cần nhập lại JSON. Nếu cần quay lui, dùng lại bản triển khai LAB trước. Việc quay lui mã không hoàn tác giao dịch đã ghi.

## Phạm vi kiểm tra

Đã kiểm tra trên Chromium với dữ liệu mô phỏng và kích thước 320, 390, 1140 px. Bao gồm chế độ sáng/tối, phân quyền, liên kết từ thẻ trận đến lịch nhiều sân, danh sách chờ, giao dịch và cơ chế PWA khi mất mạng. Cần kiểm tra trải nghiệm cài đặt thực tế trên iOS và Android sau khi triển khai LAB.

Để chạy lại các bài tự động, dùng Node.js 22 với `npm ci` và `npm test`. Bộ kiểm tra trình duyệt cần Playwright và Chromium. Chạy `node tests/layout41.mjs` ở chế độ mặc định và với biến MODE=dark. Chạy thêm `node tests/pwa46.mjs` để kiểm tra tải lại, bộ đệm và cập nhật.
