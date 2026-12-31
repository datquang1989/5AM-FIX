# 5 A.M Pickleball Team · v2.45

**Quản lý tài chính và công nợ cá nhân**  
5AM LAB · 31/12/2026

## Bắt đầu theo vai trò

| Vai trò | Đường dẫn | Thao tác |
| --- | --- | --- |
| Quản trị, Thủ quỹ | **Thu/Chi → Công nợ cá nhân** | Tạo khoản phải thu, ghi nhận thanh toán, khớp phiếu cũ, kiểm quỹ và xuất báo cáo |
| Thành viên | **Cá nhân → Ví của tôi** hoặc **Thu/Chi → Ví và công nợ của tôi** | Xem khoản cần đóng, khoản chờ kiểm tra và lịch sử nộp tiền của chính mình |
| Chủ kèo | **Thách đấu** | Ghi kết quả như trước. Nếu được cấp thêm quyền Thủ quỹ, đổi vai để ghi thu |
| Khách mời, người chưa đăng nhập | Giao diện hiện có | Không được mở ví, sổ quỹ hay nhận nhắc tiền |

Người có nhiều vai trò dùng **Đổi vai** để chuyển giữa quản lý và cá nhân. Thành viên vẫn xem được sổ Thu/Chi chung theo quyền cũ. Danh sách phải thu của từng người và các trang Excel công nợ dành cho Quản trị và Thủ quỹ. Chỉ ghi thông tin phù hợp để chia sẻ với Team vào nội dung phiếu thu chi.

## 1. Chia tiền sân và giao khoản cần đóng

1. Nếu quỹ đã trả sân, ghi **Chi → Chi đặt sân** đúng số tiền một lần. Nếu Team chưa phát sinh giao dịch, có thể tạo khoản phải thu riêng mà không ghi phiếu chi.
2. Vào **Thu/Chi → Công nợ cá nhân → Tạo khoản thu**. Chọn **Tiền sân** và chọn phiếu chi tương ứng. App lấy số tiền và ngày từ phiếu. Một phiếu chi chỉ dùng cho một lần chia.
3. Trong **Chọn nhanh**, chọn buổi đã điểm danh. Bỏ chọn người được miễn, thêm người còn thiếu và kiểm tra danh sách. App chỉ gợi ý từ danh sách điểm danh thực tế. Người mới đăng ký chưa tự động chịu phí.
4. Xem tổng tiền, số người, mức chia rồi bấm **Xác nhận tạo khoản**. Tiền lẻ được phân lần lượt cho những người đầu danh sách, mỗi người thêm 1 đồng cho tới khi đủ tổng.
5. Để thu quỹ hoặc phí giải, chọn **Quỹ hội** hoặc **Phí khác**, đặt tiêu đề rõ kỳ thu, chọn **Mức thu mỗi người** hoặc **Chia đều tổng tiền**. Có thể chọn nhanh thành viên đang hoạt động.

Chỉ tạo khoản phải thu khi Team quyết định thu lại tiền. Nếu quỹ tài trợ toàn bộ tiền sân, giữ nguyên phiếu chi. Nếu quỹ hỗ trợ một phần, dùng **Nhập số tiền riêng** với phần còn lại và ghi rõ buổi trong tiêu đề.

**Ví dụ** với sân 300.000 đồng và 6 người, mỗi người cần đóng 50.000 đồng. Khi một người nộp 20.000 đồng, ví của người đó còn 30.000 đồng tiền sân. Tạo khoản phải thu không tăng số dư quỹ.

## 2. Ghi nhận thanh toán

- Mở **Đối chiếu từng người**, tìm tên và mở dòng tương ứng. Chọn **Ghi thu**, kiểm tra ngày thực thu, nhập số tiền thực nhận rồi **Lưu phiếu thu**. Có thể thu từng phần. Chờ trạng thái **Đã lưu** trước khi chuyển vai.
- Phiếu này đã vào sổ. Tránh nhập lại qua biểu mẫu Thu/Chi chung. Nếu đã thu từ trước, kiểm tra phiếu hiện có trước khi lập thêm.
- Nếu cần sửa một phiếu, bấm **Xem** trong danh sách phiếu thu hoặc **Mở phiếu** trong mục **Cần kiểm tra**. Phiếu gắn trực tiếp với khoản phải thu phải giữ đúng người, loại khoản, ngày hợp lệ và giới hạn số tiền.
- **Khoản đã tạo → Hủy khoản** chỉ áp dụng khi chưa có tiền đã khớp. Hủy khoản giữ nguyên phiếu chi sân gốc.
- Nếu hai người đồng thời ghi thu trực tiếp cho cùng một khoản và có cảnh báo xung đột, xuất bản nháp, tải lại sổ và đối chiếu phiếu đã ghi trước khi nhập bổ sung.

## 3. Đối chiếu kèo và dữ liệu cũ

- Kèo có ngày, tỷ số hợp lệ và người thua sẽ phát sinh số chai theo thể thức hiện có. Kèo thua trắng nhân đôi. Kèo 1 chấp 2 khi bên một người thua cũng nhân đôi. App ưu tiên đơn giá lưu trong kèo, sau đó đến giá cũ của sổ, giá hiện hành và cuối cùng là mức mặc định 10.000 đồng/chai.
- Phiếu gắn đích danh được ưu tiên. Với phiếu thông thường, app đối chiếu theo người và loại khoản, từ khoản phát sinh sớm nhất đến ngày thu. Một phiếu có nhiều người được chia đều đến từng đồng. Phiếu thu sau có thể khớp khoản của tháng trước.
- App ưu tiên mã hồ sơ. Với dữ liệu cũ chỉ có tên, app so khớp tên hoặc tên cũ duy nhất. Tên trùng hoặc chưa nhận diện được sẽ xuất hiện trong **Cần kiểm tra**. Khi không chắc người nộp, app tạm hoãn nhắc các khoản cùng loại có thể liên quan.
- **Chờ đối soát** gồm số tiền chưa khớp đủ, ví dụ kèo đã báo nộp nhưng thiếu phiếu tương ứng. **Chưa phân bổ** là phần tiền thật đã có trong sổ chưa khớp được với khoản cần thu. Không trừ hai tổng này cho nhau để kết luận số nợ của Team.
- Nếu đúng người có tiền kèo chưa phân bổ, chọn **Khớp phiếu cũ**, chọn phiếu, kiểm tra ngày, số tiền và xác nhận. Thao tác giữ nguyên ngày thu và số dư. Nếu đã xác minh có nhận thêm tiền thật, dùng **Kiểm tra** rồi ghi thu. Nếu chưa đủ chứng cứ, giữ trạng thái chờ.

## 4. Ví và chuông thông báo

Thành viên vào **Ví của tôi** để xem số cần đóng lũy kế, tổng đã nộp theo sổ, các khoản chờ đối soát và từng phiếu thanh toán. Đã nộp theo sổ có thể gồm khoản ủng hộ hoặc đóng quỹ chưa gắn với đợt thu cụ thể.

Chuông → **Công nợ → Mở ví** dẫn đến đúng tài khoản. App gộp các khoản cần đóng vào một tin. Sau khi đồng bộ, tin cập nhật nếu số tiền hoặc khoản phải thu thay đổi và biến mất khi không còn khoản cần đóng. Bấm **Tải lại** để cập nhật ví đang mở. Đây là nhắc trong ứng dụng, không tự gửi tin Zalo hoặc thu tiền qua ngân hàng.

## 5. Kiểm quỹ và xuất Excel

1. Chọn tháng ở đầu tab **Thu/Chi**. Mở **Kiểm quỹ cuối tháng**, nhập tổng tiền mặt và số dư ngân hàng thực tế của quỹ tại cùng thời điểm, rồi bấm **Đối chiếu**. Kết quả cho biết khớp, thiếu hoặc thừa. Con số kiểm tra chỉ dùng tạm trên màn hình và không tạo bút toán.
2. Bấm **Xuất Excel**. Quản trị và Thủ quỹ nhận 7 trang tính. Bốn trang cũ gồm báo cáo tháng, theo khoản mục, theo tháng và toàn bộ giao dịch. Ba trang mới gồm công nợ cuối kỳ, chi tiết phải thu và đối soát.
3. Phân biệt số **thực nộp tháng** theo ngày thu với **phải thu** theo ngày phát sinh. Báo cáo tính đến hết tháng đã chọn, còn bảng trên màn hình và ví dùng toàn bộ dữ liệu hiện có. Không chia sẻ nguyên tệp báo cáo quản lý vào nhóm công khai.

## 6. Cập nhật trên LAB

1. Kiểm tra đúng kho GitHub và site Netlify LAB. Giữ nguyên LIVE v2.18. Lưu xong dữ liệu đang nhập, xuất JSON toàn Team và ghi lại bản triển khai LAB hiện tại.
2. Giải nén gói v2.45, cập nhật cả `public/`, `netlify/` và các tệp ở gốc kho LAB. Giữ nguyên biến môi trường. Không đưa JSON nội bộ hay tệp tài khoản lên GitHub.
3. Đẩy thay đổi lên nhánh mà Netlify LAB đang theo dõi. Đợi triển khai thành công, tải lại trang trên các thiết bị. Vào ví bằng tài khoản đã kích hoạt. Chỉ mở tệp HTML cục bộ sẽ thiếu phiên tài khoản và chuông trực tuyến.
4. Nâng cấp cùng site từ v2.44 không cần nhập lại JSON hoặc cấp lại tài khoản. Dữ liệu kèo cũ được đối chiếu ngay. Việc chia chi phí sân và quỹ bắt đầu từ các khoản quản trị tạo.
5. Trước khi khôi phục, kiểm tra số khoản phải thu trong bản xem trước. JSON cũ chưa có đợt thu v2.45. Khôi phục sổ cũ thay thế dữ liệu hiện hành và có thể mất liên kết mới. Sau khi đã tạo khoản, giữ bản sao v2.45 và tránh dùng bản cũ để ghi vào sổ. Triển khai lại mã cũ không hoàn tác giao dịch.
