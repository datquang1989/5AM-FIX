# 5 A.M Pickleball Team v2.23 — Mini Game mở đăng ký trước
Bản nâng từ v2.22, giữ tài khoản cá nhân và đường dẫn Netlify/GitHub cũ.

## Tính năng mới
Mini Game có hai cách tạo, tách biệt:
- **+ Mở đăng ký Mini Game**: tạo lịch và mở đăng ký ngay, chưa chọn người, chưa xếp trận.
- **+ Tạo mini game**: giữ quy trình cũ, chọn người và thiết lập thể thức trước khi tạo.
Đăng ký chung vẫn bằng tài khoản v2.22, nhận diện ID hồ sơ. Link cá nhân vẫn có nếu cần gửi khách hoặc mời riêng. Dùng chung hàng đợi và lịch sử đăng ký, một ID chỉ có một phản hồi.

## Dùng file thử (không cần Netlify)
1. Tải 5AM-v2.23-demo.html, mở trực tiếp bằng Chrome/Edge (file://).
2. Vào tab Mini Game → **+ Mở đăng ký Mini Game**.
3. Nhập tên, ngày hôm nay/tương lai, buổi, địa điểm và giờ (nếu biết), thể thức dự kiến, số chỗ. Tick đăng ký chung nếu muốn thành viên có tài khoản tự đăng ký.
4. Bấm **Tạo Mini Game và mở đăng ký**. App tạo sự kiện ở trạng thái Đăng ký trước, chưa có người chơi chính thức, chưa lập trận.
5. Dùng **Ghi đăng ký thay** để tạo nhanh vài đăng ký mô phỏng (chọn từng thành viên), hoặc cấp tài khoản thử và đăng nhập thử theo hướng dẫn v2.22, bấm **Mô phỏng link chung**. Không có link gửi Zalo thật khi chạy file HTML. Trạng thái tài khoản thử và đăng ký thử lưu riêng trong browser, không nhập mật khẩu thật. File mới có thể không dùng chung localStorage với file cũ.
6. Ví dụ đặt 4 chỗ, cho 5 người đăng ký → 4 có chỗ, 1 chờ. Hủy một người trong lúc còn mở → người chờ đầu tiên lên chỗ.
7. Khi đủ người, bấm **Đóng đăng ký & lập danh sách**, xác nhận. App nạp danh sách đang có chỗ (không nạp người chờ, khách tạm nghỉ hoặc người không còn hồ sơ).
8. Chọn thể thức, số sân, số trận, luật chơi. Có thể đổi thể thức hoặc sửa danh sách. Nếu đổi đội hình khác danh sách đã có chỗ, app yêu cầu xác nhận rõ. Với cặp cố định, app gợi ý ghép theo thứ tự đăng ký và Admin cần kiểm tra, đổi cặp; với đánh đơn cần kiểm tra nhóm giới tính đã chọn.
9. Bấm **Chốt đội hình & lưu Mini Game**. App giữ nguyên ID hoạt động và lịch sử đăng ký. Sau đó dùng chức năng xếp trận/Random và Bắt đầu như bình thường. Đăng ký không tự ghi tỷ số, điểm trình hoặc điểm danh.
10. Nếu hủy màn hình lập danh sách trước khi lưu, đăng ký đã đóng vẫn giữ nguyên; có thể mở lại trong Mở quản lý đăng ký trước khi chốt đội hình, hoặc lập lại danh sách.
11. Sau khi chốt đội hình, link đăng ký khóa, không mở lại trên cùng mini game; quản trị vẫn có thể chỉnh đội hình qua cơ chế cũ trước khi có tỷ số. Thành viên thấy Có tên/Không có tên trong đội hình đã chốt, riêng với trạng thái phản hồi ban đầu. Nếu cần một đợt đăng ký khác, tạo lịch đăng ký mới.

## Trực tuyến
- Admin hoặc Chủ kèo có quyền sử dụng nút Mở đăng ký Mini Game. Chủ kèo chỉ quản lý hoạt động do chính mình tạo. Thủ quỹ/thành viên không được tạo Mini Game.
- Sau khi tạo bấm **Tạo / sao chép link chung** (nếu bật đăng ký chung), gửi một link lên nhóm Zalo. Thành viên đăng nhập tài khoản cá nhân để đăng ký. Giữ riêng thông tin đăng nhập với mỗi thành viên.
- Chốt đăng ký thủ công lúc đạt hạn do Admin quyết định; hiện chưa có ngày/giờ hạn chót riêng hoặc thu phí tự động. App vẫn không nhận đăng ký khi quá ngày tổ chức, khi đã bắt đầu hoặc đã chốt đội hình.
- Sự kiện thông thường đã tạo sẵn ở v2.22 vẫn mở quản lý đăng ký và dùng link chung như trước; quy trình tự đưa danh sách đã đăng ký sang màn hình lập đội hình là riêng cho Mini Game tạo theo nút mới.

## Nâng cấp an toàn trên GitHub/Netlify cũ
1. Admin sao lưu toàn hệ thống trên bản đang chạy; giữ commit cũ.
2. Dùng toàn bộ 5AM-v2.23.zip, thay file trong repo đang nối với site Netlify cũ. Không chỉ cập nhật public/index.html. Bản này thêm netlify/lib/mini-signup.mjs và cập nhật state, RSVP, member. Giữ nguyên Netlify Blobs, môi trường mật khẩu Admin/Thủ quỹ/Chủ kèo, tên site, repository và đường dẫn.
3. Commit/push, chờ Netlify triển khai. Tài khoản cá nhân v2.22 lưu trong cùng kho p5am-auth22 nên được giữ khi triển khai trên site cũ. Không khôi phục backup chỉ vì nâng phiên bản. Cơ chế khôi phục của v2.22 vẫn vô hiệu tài khoản cũ để tránh nhầm danh tính, phải cấp lại nếu thực sự khôi phục.
4. Kiểm tra đăng nhập Admin và tài khoản thử đã cấp; đối chiếu số thành viên/sự kiện/quỹ; tạo một Mini Game thử 2–4 chỗ, mở link chung, dùng hai tài khoản khác nhau để đăng ký/hủy. Sau đó chốt, kiểm tra danh sách/đội hình đúng và link không nhận thêm phản hồi.
5. Không công khai bản HTML demo trong thư mục public: chỉ chứa roster gốc để anh thử tại máy. Bản deploy lấy danh sách từ Netlify Blobs như v2.22.
6. Nếu deploy lỗi, giữ dữ liệu, kiểm tra logs. Không rollback mã nguồn xuống v2.22/v2.21 trong khi có Mini Game đang ở trạng thái đăng ký trước chưa hoàn tất; bản cũ không có màn hình/giới hạn trạng thái mới. Nếu cần rollback, trước hết kết thúc hoặc sao lưu các sự kiện đang đăng ký, kiểm tra phù hợp.

## Kiểm thử
Bản v2.23 bổ sung kiểm thử tạo sự kiện và đăng ký nguyên tử trên cùng bản ghi ETag/CAS, từ chối truy cập sai quyền, không khởi động khi chưa chốt, chặn mở link sau khi chốt, kiểm tra danh sách chờ, bảo toàn ID/histories, mô phỏng đăng ký trước, chuyển danh sách sang form thi đấu và đổi thể thức. Cần kiểm thử giao diện trên trình duyệt và site Netlify thực trước khi sử dụng chính thức.
