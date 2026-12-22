# Yêu cầu sửa Festgift

Giữ nguyên giao diện, nội dung cá nhân hóa, hình ảnh, nhạc, màn khóa, lau sương, chuyển cảnh gió tuyết, chữ hạt, quả cầu ký ức, thiệp lời chúc, thư và đêm Thánh.

- Xóa cây thông riêng do bundle nền `gs` dựng. Không tạo hoặc chỉ ẩn cây cũ.
- Trước cảnh gió tuyết vào màn cây, nền 3D không có cây thông trung tâm.
- Chỉ tạo một cây xanh lá đậm bằng chính factory/vật liệu/texture của cảnh cây `nm`; cây nằm tại tâm nền 3D (x=0,z=0) cạnh quà và được giữ lại qua các màn sau.
- Giữ thao tác thắp sao, đèn và hiệu ứng xuất hiện sau gió tuyết. Không tạo hai cây đồng thời.
- Sửa compositing để các cảnh WebGL không bị opacity 0.55 hoặc screen blend tẩy màu. Không phủ nền ảnh cũ lên nền 3D.
- Thiệp lời chúc đang rơi phải nhận được click/touch thật, mở đúng người gửi, đóng và đọc tiếp được. Không lấy mất thao tác của UI hoặc thao tác kéo nền.
- Bỏ Santa vàng lớn của lớp hiệu ứng trước; giữ chuyến bay Santa/tuần lộc có sẵn trong nền 3D.
- Rà soát chuyển cảnh, resize, desktop và điện thoại; có kiểm thử hồi quy cho các lỗi đã sửa.
