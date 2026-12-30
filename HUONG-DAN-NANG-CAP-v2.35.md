# 5 A.M Pickleball Team v2.35

**30/12/2026 · Xem thể thức trước khi đăng ký và chọn sân quen**

## Thành viên

Vào **Tổng quan → Hoạt động đang mở đăng ký**. Ngay dưới ngày, giờ và địa điểm, mỗi Mini Game hoặc Giải đấu ghi rõ thể thức. Dòng **Dự kiến** cho biết Chủ kèo chưa chốt danh sách.

- Với Round Robin, thẻ mô tả cách bốc cặp hoặc chia đều số trận, có phân trình hay không. Nếu Chủ kèo chọn nội dung cụ thể, thẻ hiện các nội dung đó.
- Với đánh đơn, cặp cố định và đồng đội, thẻ hiện nội dung và các vòng đã chọn. Ví dụ, **Cặp đôi cố định · Đôi nam nữ** và **Vòng bảng → Bán kết → Chung kết**.
- Với Team MLP, thẻ giải thích thứ tự các game và cách phân thắng thua khi hòa 2–2.

Chọn tên hoạt động để xem chi tiết hoặc bấm **Đăng ký tham gia** ngay trên thẻ. Quy tắc giữ chỗ, danh sách chờ và hủy đăng ký vẫn như trước.

## Chủ kèo và quản trị

1. Vào **Mini Game** hoặc **Giải đấu** rồi bấm **+ Mở đăng ký** của mục tương ứng.
2. Mở **Sân đấu / địa điểm** và chọn sân quen. Có thể để trống hoặc chọn **Nhập sân khác…**. Tên nhập tay chỉ dùng cho sự kiện đó. Để bổ sung sân dùng chung, quản trị hoặc thủ quỹ vào **Thu/Chi → Thiết lập sân đấu**.
3. Chọn thể thức. Với Round Robin truyền thống, có thể tích nhiều nội dung. Với cặp cố định hoặc đánh đơn, chọn nội dung phù hợp. Nếu có vòng bảng, chọn lộ trình ở **Các vòng thi đấu**. BK là bán kết, CK là chung kết.
4. Đọc bản xem trước, nhập số chỗ, bật **Mở đăng ký chung cho thành viên có tài khoản**, rồi tạo sự kiện.
5. Với hoạt động đã mở từ bản cũ, vào **Thông tin sự kiện** để bổ sung nội dung hoặc vòng đấu khi chưa chốt. Hãy báo cho người đã đăng ký nếu có thay đổi. Thành viên đang mở app có thể tải lại để xem cập nhật.
6. Khi đóng đăng ký, app chuyển lựa chọn dự kiến sang bước lập lịch nếu giữ nguyên thể thức. Chủ kèo kiểm tra lại số người, điều kiện thi đấu và đội hình trước khi lưu. Việc chọn nội dung không tự loại người đã đăng ký hay thay đổi thứ tự chờ.

## Thử trên máy

Mở **5AM-v2.35-demo.html** trực tiếp trong trình duyệt. Chọn **Vào thử tài khoản Minh Anh** để xem thẻ đăng ký. Tải lại trang và chọn **Thử quản trị**, sau đó chọn tab **Mini Game** hoặc **Giải đấu** để thử mở đăng ký. Dữ liệu minh họa được đặt lại khi tải lại trang.

## Nâng cấp trên GitHub và Netlify hiện tại

1. Sao lưu dữ liệu bằng tài khoản quản trị. Giữ lại commit đang chạy và đối chiếu các tùy chỉnh riêng.
2. Giải nén **5AM-v2.35.zip** vào thư mục gốc của kho GitHub đang nối với Netlify. Giữ nguyên site, tên miền, biến môi trường và kho dữ liệu Blobs.
3. Cập nhật đồng bộ giao diện và Netlify Functions. Các tệp chính gồm **public/index.html**, **netlify/functions/member.mjs**, **netlify/lib/mini-signup.mjs** và tệp mới **netlify/lib/format35.mjs**. Không dùng HTML demo để triển khai. Có thể kiểm tra bằng Node.js 22 với `npm ci` và `npm test`.
4. Sau khi triển khai thành công, tải mới trang. Dùng hai phiên trình duyệt riêng để kiểm tra tài khoản Chủ kèo và thành viên cùng thấy đúng sân, nội dung và vòng đấu của một hoạt động thử.
5. Bản này không yêu cầu nhập lại dữ liệu hay cấp lại tài khoản. Để quay lại mã cũ, triển khai lại commit đã giữ. Không khôi phục dữ liệu cũ chỉ để đổi phiên bản mã vì có thể mất các đăng ký mới.
