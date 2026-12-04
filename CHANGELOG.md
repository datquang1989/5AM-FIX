# Lịch sử phiên bản – 5 A.M Pickleball

Cách dùng: mỗi lần cập nhật, file gửi kèm có tên dạng `5AM-vNN.zip`. Muốn quay lại phiên bản nào, báo số phiên bản (ví dụ v7) để lấy đúng gói đó.
Lưu ý: dữ liệu (thành viên, giải đấu, quỹ) lưu riêng trên Netlify nên đổi phiên bản code không làm mất dữ liệu. Phiên bản hiện tại hiển thị ở cuối trang app.

| Bản | Nội dung chính | File thay đổi |
|---|---|---|
| v1 | Sửa lỗi đăng nhập quản trị: khung đăng nhập, kiểm tra mật khẩu ngay, giữ phiên, hỗ trợ mật khẩu tiếng Việt | index.html, state.mjs |
| v2 | Phân trình chi tiết S+/S/S−… (15 mức) | index.html |
| v3 | Tab Hỏi/Đáp: mốc trình, cách tính điểm | index.html |
| v4 | BXH Tổng quan hiện top 10 + nút xem đầy đủ | index.html |
| v5 | Chấm trình game Đánh nối và WC rally (hệ số 0.03) | index.html |
| v6 | Màu riêng cho các nhóm trình S–A–B–C–D | index.html |
| v7 | Giao diện trận đấu mới (bảng điểm, huy chương, Δ trình) | index.html |
| v8 | Thẻ số liệu Tổng quan có màu và biểu tượng | index.html |
| v9 | Tab Tập luyện (sáng/chiều/tối, hệ số 0.03) | index.html |
| v10 | Mục Nổi bật trong tháng ở Tổng quan | index.html |
| v11 | Tab Thu/Chi (thủ quỹ nhập liệu, biến TREASURER_PASSWORD) | index.html, state.mjs, fund.mjs (mới) |
| v12 | Random Robin Đôi Nam Nữ; sửa lỗi treo khi random nhiều người; hiển thị số phiên bản | index.html |
| v13 | Random Robin Hỗn hợp (đôi nam nữ + đôi cùng giới trong cùng hoạt động, cân bằng số trận nam/nữ) | index.html |
| v14 | Random Robin Hỗn hợp đều số trận (chọn số sân + số trận/người, tạo toàn bộ lịch một lần) | index.html |
| v15 | Bản quyền ở chân trang; tab Thông báo; tab Thành viên tách Nam/Nữ + phong độ 5 trận + xuất Excel/CSV; sửa người tham gia khi chưa bắt đầu, chọn người tách Nam/Nữ; Giải Đánh team nhiều vòng (vòng bảng → bán kết → chung kết, tranh 3-4); thêm các thể thức Mini game vào Giải đấu | index.html |
| v16 | Mini game có Đánh Team và Đánh Team có phân trình (tự chia team cân bằng nam/nữ, trình); Random Robin hỗn hợp đều số trận có phân trình (mini + giải); tình trạng sức khỏe thành viên | index.html |
| v17 | Danh sách thành viên từng Team trong các hoạt động Đánh Team; bảng Nam/Nữ ở tab Thành viên xếp dọc, không bị cắt cột Phong độ (5 trận); nút kết quả ngẫu nhiên (test) và xoá tỷ số | index.html |
| v18 | Chấm trình kiểu DUPR: kết quả xét cả tỷ số, K giảm theo số trận đã đánh, hệ số theo loại hoạt động (mini/giải/tập) và Đánh nối/WC; thông số chỉnh được trong Hỏi/Đáp (mục 12); viết lại mục 3, 6, 7, 8 | index.html |
| v19 | Nhóm trình S-A-B-C-D chỉ admin thấy (điểm trình số vẫn hiện cho mọi người); admin có nút Ẩn/Hiện nhóm ở đầu trang | index.html |
| v20 | Tab mới Độ / Thách đấu (Kèo Đơn/Kèo Đôi, chai nước, sụp hầm x2) + thống kê tháng ở Tổng quan; sao lưu/nhập JSON cho Thu/Chi (cả trong JSON tổng) | index.html |
| v21 | Đổi tên tab thành Thách đấu; đơn vị ghi rõ chai nước; chỉ tính chai nước của người thua (đóng quỹ hội), bỏ chai nhận/ròng | index.html |
| v22 | Thiết kế lại tab Thách đấu (banner, bục top 3, bảng xếp hạng ủng hộ quỹ, thẻ VS); banner kết quả thách đấu - ủng hộ quỹ ở Tổng quan | index.html |
| v23 | Kết quả Thách đấu được tính vào điểm trình như buổi Tập luyện (Đơn→điểm Đơn, Đôi→điểm Đôi) và hiện trong lịch sử trận | index.html |
| v24 | Tab Thành viên: nút Tính toán đặt sân (chỉ Quản trị/Thủ quỹ) - chọn nhóm đăng ký 2-4-6/3-5-7/Full/Lai rai từng người, tính số sân mỗi buổi, tổng giờ, tiền sau chiết khấu, bảng chia tiền từng người (lai rai +10%) | index.html |
| v25 | Công cụ đặt sân dùng được cả khi chạy file index.html trực tiếp (không có máy chủ); khi có máy chủ vẫn chỉ Quản trị/Thủ quỹ | index.html |
| v26 | Tool đặt sân: tính 1 tháng hoặc quý; giá sân sáng T2-T6 và T7 tách riêng (phân bổ tiền theo giá); chọn thành viên theo danh sách tick từng nhóm; sửa được số buổi từng tháng (nghỉ lễ/Tết) | index.html |
| v27 | Tool đặt sân: nút Lưu phiên bản (ghi tài khoản + thời điểm, lưu lên máy chủ qua court.mjs), danh sách phiên bản đã lưu để đối chiếu/nạp lại/xoá, xuất CSV kết quả đặt sân + chia tiền thành viên | index.html, court.mjs (mới) |
| v28 | Tool đặt sân: mở ra tự nạp thông số của bản lưu mới nhất (mọi tài khoản thấy cùng bản), hiển thị bản lưu cuối do ai/lúc nào, cảnh báo khi đang khác bản lưu + nút Nạp bản mới nhất | index.html |
| v29 | Thu/Chi: ô số tiền tự thêm dấu chấm phân cách + đọc bằng chữ; người nộp/nhận chọn từ danh sách thành viên hoặc Khác (nhập tên); xuất báo cáo .xlsx định dạng (4 sheet: báo cáo tháng, theo khoản mục, theo tháng, toàn bộ giao dịch) | index.html |
| v30 | Quản trị sửa tên, nhóm trình/điểm ban đầu và xoá thành viên (xác nhận bấm 2 lần; xoá có cảnh báo + tự tải JSON sao lưu) | index.html |
| v31 | Tab lớn Phân tích (nhóm 1: đánh đôi) - partner yêu thích / kém hiệu quả, đối thủ yêu thích / dè chừng nhất, cặp đôi ăn ý nhất/kém nhất, hồ sơ cá nhân, bảng tổng hợp toàn đội | index.html |
| v32 | (1) Đánh team 2 Team: chọn số lượt đấu (1-5), mỗi lượt gồm N game, thắng quá nửa game = thắng lượt, quá nửa lượt = thắng trận, lượt thừa tự bỏ qua; (2) Chấm trình: K cơ bản 0.02, K người mới 0.01, thêm 'co về điểm ban đầu' theo độ tin cậy n/(n+6), hiển thị độ tin cậy, bảng so sánh cũ/mới cho Quản trị | index.html |
| v33 | Hồ sơ thành viên: khung Thành tích trang trọng (Vô địch/Á quân/Hạng ba Mini game & Giải đấu, cá nhân và đồng đội, số lần tham dự). Tài khoản mới "Chủ kèo" (HOST_PASSWORD): tự tạo & nhập liệu Mini game/Giải đấu/Thách đấu của mình, không xoá được dữ liệu người khác; quản trị lưu không làm mất kèo của chủ kèo | index.html, state.mjs, HUONG-DAN.md |
| v34 | Thể loại "Đánh Team MLP" cho Mini Game/Giải đấu: 4 game (đôi nữ, đôi nam, 2 đôi nam nữ) + Dreambreaker khi hoà 2-2 (đơn luân phiên tới 21, thứ tự người giao, tính như 1 game thắng 3-2), hỗ trợ nhiều lượt và vòng bảng/bán kết/chung kết | index.html |
| v35 | Tab Thách đấu: thêm "Kèo Team MLP" (2 nam + 2 nữ mỗi bên, 4 game + Dreambreaker khi hoà 2-2, bên thua 4 người đóng quỹ, 4-0 sụp hầm x2, tính trình 4 game đôi) | index.html |
| v36 | Kèo Team MLP (Thách đấu): đặt tên cho từng Team, hiện trong danh sách kèo và màn hình Tổng quan, sửa được tên sau khi tạo | index.html |
| v37 | Thách đấu: sửa kèo chưa có kết quả (VĐV, chai nước, ngày, tên Team…), khung VS "hầm hố" cho kèo Team MLP · Tổng quan: nút "Nhóm trình: Hiện/Ẩn" · Thu/Chi: thống kê bóng pickleball (nhập, tồn, hư/mất, kiểm kê, 6 tháng) · Chia team cân bằng: tới 10 phương án khác nhau để chọn | index.html, fund.mjs |
| v38 | Đồng bộ an toàn: hàng đợi lưu + tự thử lại + cảnh báo đỏ khi chưa lưu được, lưu ngay khi rời/khoá trang, chống ghi đè bằng bản cũ (số phiên bản _rev, tự gộp thay đổi từ thiết bị khác), tự làm mới mỗi 30 giây cho TK đã đăng nhập | index.html, state.mjs |
| v39 | Thách đấu: kèo chưa xác định ngày (khu riêng, chốt ngày sau mới nhập được kết quả), màu kèo MLP đổi sang navy–lime–xanh trời hợp tông app, tên VĐV to và nổi hơn · Tổng quan: BXH trình nam/nữ thiết kế lại kiểu thể thao (bục podium top 3, thanh trình, phong độ 5 trận) | index.html |
| v40 | 25/11/2026 | Đấu Team: thắng trận +1 điểm, hoà +0,5 điểm mỗi Team (BXH Team có cột Điểm, T-H-B). Thách đấu: 2 BXH song song kiểu thể thao «Đóng quỹ» và «Chiến thần» (kèo thắng nhiều nhất), có chuyển tháng/tích luỹ. |
| v41 | 25/11/2026 | Sửa thanh đỏ «Chưa lưu được lên máy chủ»: bấm giờ lưu lại thật (trước đây kẹt khi xung đột/mạng treo), tự hết giờ chờ sau 25s, thanh đỏ ghi rõ nguyên nhân. |
| v42 | 27/11/2026 | Sửa lỗi tài khoản thủ quỹ không nhập được bóng pickleball (ô nhập bị khoá); sửa màu/viền thanh đỏ hư/mất trong biểu đồ bóng bị ảnh hưởng bởi BXH mới. |
| v43 | 27/11/2026 | Phân tích: thêm tab con «Đánh đơn» và «Đánh team». Đồng bộ: chỉ gửi lên máy chủ khi dữ liệu thật sự thay đổi (trước đây bấm tab cũng gửi), gửi nền chỉ khi đóng trang và tính theo byte, thanh trạng thái ✓ Đã lưu + nút «Lưu ngay» / «Tải mới nhất». Tổng quan: Thách đấu hiện đủ 2 BXH Đóng quỹ + Chiến thần. |
| v44 | 27/11/2026 | BXH trình nam/nữ ở Tổng quan: top 3 bổ sung điểm Đơn, số trận, tỷ lệ thắng và 5 trận gần nhất (giữ nguyên thiết kế bục podium). |
| v45 | 01/12/2026 | Hỏi đáp: bảng mốc trình theo nhóm/khoảng điểm + thang điểm. Thành viên: thêm nhóm «Khách mời» (team khác, có nhãn KM, không vào BXH/thống kê team). Thu/Chi: thống kê theo thành viên (chọn 1 hoặc nhiều, lọc tất cả/năm/tháng). |
| v46 | 01/12/2026 | Thu/Chi: khoản «Chi đặt sân» chọn nhanh Sân 3K / Sân TB bằng nút bấm (hoặc Sân khác nhập tay). |
| v47 | 01/12/2026 | Tổng quan: số thành viên/nam/nữ tính đúng (không gồm khách mời, khách hiển thị riêng). Thu/Chi theo thành viên: menu mới chọn Tháng/Quý/Năm/Tất cả, chọn kỳ, tìm tên, thẻ kết quả. Thành viên: danh sách dạng thẻ cầu thủ phong cách thể thao, tìm kiếm + sắp xếp. |
| v48 | 02/12/2026 | Mini game & Giải đấu: thể loại mới «Cặp đôi cố định» — chọn nội dung Đôi Nam / Đôi Nữ / Đôi Nam Nữ / Đôi hỗn hợp (kiểm tra giới tính từng cặp), chọn từng cặp; thể thức Vòng tròn tính điểm, Vòng bảng → Chung kết, hoặc Vòng bảng → Bán kết → Chung kết (+ tranh hạng 3-4). Tự tạo lịch các trận, BXH cặp đôi, nhà vô địch; điểm trình cá nhân vẫn cập nhật. Sự kiện «Cặp cố định» cũ vẫn giữ nguyên. |
| v49 | 02/12/2026 | Sửa lỗi hiển thị: tên thành viên/khách mời trong các trận (cặp cố định, team…) bị cắt thành «A…» do trùng tên class với nút ‹ › ở Thu/Chi — nay hiện đủ tên, tên dài tự xuống dòng. |
| v50 | 02/12/2026 | Thách đấu: dưới BXH thêm khối «Còn nợ chai nước – cần thu» (tổng người nợ / số chai / số kèo; bấm từng người xem chi tiết từng kèo; nút sao chép danh sách nhắc nợ). Chỉ hiện với Quản trị, Thủ quỹ, Chủ kèo (Chủ kèo chỉ thấy các kèo do mình tạo); khách xem không thấy. |
| v51 | 03/12/2026 | Cặp đôi cố định: thêm thể thức nhiều bảng (2/3/4 bảng, bốc thăm ngẫu nhiên hoặc chia theo thứ tự nhập) → Bán kết/Chung kết (2 bảng: bán kết chéo nhất–nhì; 3 bảng: 3 nhất bảng + nhì xuất sắc nhất; 4 bảng: 4 nhất bảng), BXH riêng từng bảng. Đánh đơn ở Minigame/Giải đấu thiết kế lại như cặp đôi cố định: chọn Đơn nam / Đơn nữ, cùng các thể thức vòng tròn / vòng bảng / nhiều bảng. Sự kiện đánh đơn cũ vẫn giữ nguyên. |
| v52 | 03/12/2026 | Thách đấu: thêm BXH thứ 3 «⚙️ CỖ MÁY CÀY SÂN» (thành viên đấu nhiều kèo nhất) cạnh BXH Đóng quỹ và Chiến thần, ở cả tab Thách đấu và khối Thách đấu trong tab Tổng quan; 3 BXH tự xếp 3 cột trên màn hình rộng, 1 cột trên điện thoại. |
| v53 | 03/12/2026 | Tab Phân tích: thêm bộ lọc Hiển thị «Tất cả / Thành viên / 🎟 Khách mời» (đánh đôi, đánh đơn, đánh team), gắn nhãn KM, ô chọn hồ sơ chia nhóm Thành viên/Khách mời, nút «📊 Phân tích» trong hồ sơ từng người (kể cả khách mời). BXH trình Nam/Nữ ở Tổng quan: thêm nút 🎟 trên bảng để chuyển giữa «chỉ thành viên» và «gồm cả khách mời» (khách có nhãn KM). |
| v54 | 04/12/2026 | Thách đấu: nút «🔒 Chốt kèo» (và chốt hàng loạt) cho kèo đã thi đấu + đóng quỹ — kèo đã chốt không sửa/xoá được (chỉ Quản trị mở khoá bằng cách gõ MOKHOA); xoá kèo đã có kết quả phải gõ XOA xác nhận; máy chủ (state.mjs) cũng chặn Chủ kèo xoá/sửa kèo đã chốt. Hiện kèo các tháng sau: mục «Kèo sắp tới» và cho bấm › sang tháng có kèo. Đã kiểm tra: Thủ quỹ không lên/sửa/xoá được kèo. Thành viên: tuỳ chọn «Cho phép thi đấu cả nội dung Nam/Nữ» (1 hồ sơ duy nhất, không cần tạo 2 nhân vật) áp dụng ở cặp cố định/đơn, đội, kèo MLP, Minigame bảng Nam/Nữ. |
| v55 | 04/12/2026 | Tab Tập luyện: điểm danh từng buổi (thành viên/khách mời, thêm người đến ngoài danh sách), BXH Chuyên cần theo tháng/quý/năm/tất cả (có nút 🎟 +KM, chuỗi buổi liên tiếp, tách sáng/chiều/tối). Buổi cũ chưa điểm danh coi như có mặt toàn bộ. Chỉ sửa public/index.html. |
