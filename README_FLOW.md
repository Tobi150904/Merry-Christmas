# Noel của Mai — luồng trải nghiệm

## Luồng chính

1. Hanoi: khóa mật mã → lau sương → cây thông → Santa 3D thả hộp quà → quả cầu ký ức → lời chúc mọi người (không có màn thư riêng) → Đêm Thánh.
2. Cuối Đêm Thánh: lời dẫn “Mình về nhà nhé” và “Mai”, máy quay morph/tiến gần ngôi nhà đang có trong cùng nền 3D, tối màn hình, rồi chuyển sang House.
3. House: “Mở cửa cùng chibi” → gác mái → các điểm tương tác tĩnh (quả cầu, máy cassette, phim, thư và cửa sổ theo dữ liệu đã đóng gói). Cửa sổ morph từ ô kính sang finale Hanoi thật; ảnh và lời chúc dành cho Mai rơi trên cảnh, nút “Về phòng” trở về gác mái.

## Các thay đổi đã áp dụng

- Chỉ còn xe kéo Santa 3D trong nền trời; không thêm sprite/xe kéo DOM thứ hai. Thời lượng delivery là 14 giây ở luồng thường, 12 giây ở chế độ preview nhanh, hộp được thả theo timeline sẵn có.
- Tắt ambient gold-speck sparkles ở cả ba tier chất lượng. Tuyết và pháo hoa vẫn giữ. Các chấm/viền vàng đánh số từng thấy trong ảnh kiểm thử là lớp điều khiển/annotation của công cụ browser, không phải thành phần của website; `.lk-dots` nếu xuất hiện là chỉ báo trạng thái khóa, không phải hạt sáng.
- Finale bật rõ ràng và chọn item có sẵn `nhatholon` (Nhà thờ Lớn Hà Nội). Ảnh người dùng gửi được xử lý để chỉ bầu trời thành trong suốt; giữ nhà thờ, cây, đèn và toàn bộ nền tuyết trong cùng khung hình, không crop. Alpha cho phép nền 3D lộ qua vùng trời; hiệu ứng pháo hoa của scene vẫn giữ nguyên. Dùng ảnh alpha cho bản wide/tall và thumbnail, với cache key mới.
- Cửa sổ dùng cờ cùng-origin `bg=house` để bỏ qua luồng khóa/intro và gọi thẳng hàm finale có sẵn của Hanoi. Nhờ đó iframe thực sự hiện finale `nhatholon` trên nền tuyết 3D, giữ cây thông và pháo hoa; `start=finale` đã bị loại vì source không xử lý tham số đó.
- House là viewer tĩnh: nội dung đọc từ `house/data/noel-room.json`, không tải creator bundle, không còn liên kết “Tạo nhà Noel”; thao tác account/editor bị ẩn/vô hiệu hóa. CSP chỉ cho kết nối cùng origin và smoke test House ghi nhận viewer `ready`, không có request ngoài origin.

## Tham chiếu demo Nhà thờ Lớn

Demo người dùng cung cấp: <https://x.festgift.top/demo?id=54ec6f7c-0b5c-4de0-adb3-72ebf915bca1>. Trang public nhận diện catalogue “Nhà thờ Lớn Hà Nội”, và Hanoi source đóng gói sẵn finale tương ứng. Tuy nhiên CAPTCHA/redirect ngăn đọc cấu hình API riêng của demo trong phiên làm việc; do đó không khẳng định đã sao chép mọi tham số riêng (ví dụ vị trí/tuỳ biến pháo hoa) từ cấu hình share. Bản ghép dùng đúng asset scene Hanoi có sẵn và giữ renderer/pháo hoa nguyên bản của source Hanoi.

## Chạy thử

Giải nén và phục vụ thư mục bằng web server tĩnh (không mở trực tiếp bằng `file://` vì app tải `config.json` và dữ liệu House bằng fetch). Mở `index.html`; finale bên cửa sổ House dùng cùng origin. Tên người nhận được đổi thành Mai và tên người gửi đã được xóa.
