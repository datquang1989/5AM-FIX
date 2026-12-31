# 5 A.M Pickleball Team · v2.46

**Giao diện điện thoại và cài đặt PWA**  
5AM LAB · 31/12/2026

Bản này nâng cấp từ v2.45 cho site LAB riêng. Giữ nguyên site v2.18 đang vận hành. Việc cài biểu tượng lên điện thoại không tạo thêm tài khoản và không chuyển dữ liệu giữa hai site.

## Cách sử dụng

| Anh muốn làm gì? | Thao tác |
| --- | --- |
| Chuyển giữa 10 mục Team | Vuốt ngang trên hàng biểu tượng ở phía trên hoặc bấm mũi tên hai bên. Tab đang chọn có gạch xanh chanh. Khi cuộn trang, thanh này vẫn ở đầu màn hình. |
| Đăng ký, xem lịch riêng hoặc theo dõi ví | Đăng nhập thành viên, mở **Tổng quan** để đăng ký. Chạm **Tên mình · Cá nhân** để xem lịch thi đấu, kèo, thành tích, phong độ và ví. Chọn **Về Team** để trở lại. |
| Tìm một giải, Mini Game hoặc buổi tập | Gõ tên, sân hoặc người chơi. Trên điện thoại bấm **Bộ lọc** để mở thêm trạng thái, tháng và cách sắp xếp. |
| Kiểm tra lời mời | Bấm chuông ở đầu trang. Nút mũi tên vòng tròn dùng để tải lại. Nút mũi tên ra khỏi cửa dùng để đăng xuất. |
| Đổi sáng và tối | Đổi giao diện hệ thống trên điện thoại. Trang đang mở tự đổi theo cài đặt mà trình duyệt nhận được. |
| Xem phiên bản và kết nối | Chọn **Cài app**, **Ứng dụng** hoặc biểu tượng ở góc phải đầu trang. |

Quyền truy cập giữ như v2.45. Người xem công khai chỉ thấy các mục công khai. Khách có thể tự đăng ký hoạt động mở, xem lịch, kết quả và xếp hạng. Khách không có danh bạ nội bộ hay sổ quỹ. Chức năng quản lý, đổi vai và ghi sổ vẫn cần đúng quyền.

## Cài lên điện thoại

Mở đúng địa chỉ **HTTPS của LAB** khi có Internet. Nếu đang dùng trình duyệt trong Zalo, chuyển sang Safari hoặc Chrome. Có thể cần đăng nhập lại khi mở từ màn hình chính.

- **iPhone** — Mở bằng Safari, chọn **Chia sẻ → Thêm vào Màn hình chính**, bật **Mở dưới dạng ứng dụng web** nếu có, rồi bấm **Thêm**.
- **Android** — Trong Chrome, chạm **Cài app → Cài ứng dụng** nếu trình duyệt hiện nút này. Nếu chưa thấy, mở menu trình duyệt và tìm **Cài đặt ứng dụng** hoặc **Thêm vào màn hình chính**. Khả năng cài và tên mục tùy trình duyệt.
- **Máy tính** — Có thể dùng web như trước. Nếu trình duyệt hỗ trợ, dùng nút cài trên thanh địa chỉ.
- **Mở trực tiếp public/index.html** — Chỉ dùng cho mô phỏng cục bộ. Không cài PWA, không đồng bộ với Team. Giữ nguyên thư mục fonts cạnh tệp HTML để dùng phông chữ đi kèm.

## Mạng và cập nhật

- Lần đầu cần có mạng để tải trang và chuẩn bị trang dự phòng. Khi mất mạng giữa chừng, giữ nguyên màn hình nhập liệu. Khi có mạng lại, kiểm tra trạng thái lưu và dữ liệu hiện có trước khi gửi lại, nhất là lúc ghi thu/chi hoặc chốt điểm.
- Nếu mở lại trang chính lúc mất mạng sau lần chuẩn bị thành công, app hiện hướng dẫn kết nối lại. Không xem dữ liệu nội bộ hay gửi đăng ký ngoại tuyến. Không có hàng đợi giao dịch mới hay thông báo đẩy khi đóng app.
- Bộ nhớ đệm PWA chỉ giữ phông chữ, biểu tượng, tệp cấu hình cài đặt và trang dự phòng. Không lưu phản hồi API, trang Team hoặc đường dẫn lời mời trong bộ đệm này. Dữ liệu cục bộ, bản nháp và phiên đăng nhập dùng cơ chế sẵn có của v2.45. Trên máy dùng chung, luôn đăng xuất khi xong.
- Khi thấy **Cập nhật**, lưu mọi biểu mẫu, đợi đồng bộ và kiểm tra các cửa sổ khác. Chọn **Cập nhật và mở lại** rồi xác nhận. Có thể bấm **Kiểm tra cập nhật** trong bảng thông tin ứng dụng. Nếu chưa thấy, đóng các cửa sổ sau khi lưu và mở lại khi có mạng.

## Nâng cấp đúng site LAB

1. Kiểm tra tên kho GitHub và tên site Netlify thử nghiệm. Vào **Tổng quan** trên LAB để xuất bản sao lưu hiện tại và cất riêng. Ghi lại bản triển khai đang chạy để quay lui nếu cần.
2. Giải nén gói ZIP. Đặt nội dung ở gốc kho LAB, cùng cấp với netlify.toml. Cập nhật cả public/, netlify/, package.json, package-lock.json và netlify.toml. Không đưa bản sao lưu, mật khẩu hay bảng tài khoản lên GitHub.
3. Dùng site LAB hiện có, giữ nguyên các biến môi trường và kho dữ liệu của site. Thư mục xuất bản là public, thư mục hàm là netlify/functions, Node.js 22. Phục vụ từ gốc tên miền của site. Chỉ thay index.html sẽ thiếu chức năng PWA.
4. Sau khi Netlify triển khai thành công, mở link LAB, kiểm tra phiên bản v2.46, chuyển sáng/tối và thử cài. Kiểm tra đăng nhập, đổi vai, hoạt động mở, danh sách kèo và số dư quỹ. Không cần khôi phục JSON nếu đang dùng cùng dữ liệu LAB v2.45.
5. Nếu phải quay lui, lưu hết dữ liệu đang nhập và triển khai lại bản LAB trước đó. Việc này chỉ đổi mã, không hoàn tác giao dịch. Nếu biểu tượng còn giữ tài nguyên cũ, quản trị kỹ thuật có thể gỡ đăng ký service worker và chỉ xóa bộ đệm có tiền tố 5am-shell- của LAB. Tránh xóa toàn bộ dữ liệu trang vì có thể mất bản nháp cục bộ.

## Kiểm tra kỹ thuật

- Gói bổ sung manifest.webmanifest, sw.js, offline.html, biểu tượng và phông Barlow có kèm giấy phép. Mỗi lần đổi tài nguyên tĩnh phải tăng phiên bản bộ nhớ đệm trong public/sw.js.
- Dùng Node.js 22, chạy `npm ci` rồi `npm test`. Các kiểm tra giao diện cần thêm Playwright và Chromium. Có thể đặt CHROMIUM_PATH theo đường dẫn trình duyệt. Chạy `node tests/pwa46.mjs`, `node tests/layout41.mjs` và chạy lại bài bố cục với biến môi trường MODE=dark.
- Kiểm tra trên Chromium với kích thước màn hình mô phỏng không thay thế việc cài trên iPhone hoặc Android thật. Các nút cài và trải nghiệm mở toàn màn hình phụ thuộc thiết bị.
