# Kiến trúc Festgift

Web tĩnh giữ nguyên mã từ ZIP: `index.html`, CSS, hai bundle Three.js độc lập (`js/gs/main.js` nền 3D và `js/nm/main.js` điều phối cảnh/hiệu ứng), `config.json` và tài nguyên local. Không backend, không gọi API Festgift.

Thiết kế giữ nguyên bản gốc: đêm Noel, tuyết lạnh, thông xanh đậm, ánh đèn vàng, chữ Dancing Script/Be Vietnam Pro và nội dung cá nhân hóa hiện có. Không thay tài nguyên hoặc thêm hình minh họa.

Nền `#snow` ở lớp 0, hiệu ứng `#webglCanvas` ở lớp 1, các màn DOM và công cụ ở lớp trên. Cần tách cảnh 3D nền khỏi scene effect: renderer effect có alpha thật, không dùng CSS screen/opacity để giả transparency. Bloom giữ RGB phát sáng nhưng không biến vùng trống thành lớp đục.

Cây xanh đậm dùng chung factory `v0` của bundle nm với context Three.js của gs. Context quản lý frame/tween/resize, tọa độ và vòng đời cây, không dựng cây cũ `Mg`. Thiệp raycast nhận sự kiện trên lớp sở hữu tương tác của cảnh; tọa độ dựa trên canvas rect.

Composer effect có pass xuất màu linear→sRGB và giữ coverage alpha. Vật liệu additive không ghi coverage hình vuông của sprite. ShaderMaterial của cây/hạt nằm trong renderer nền được thêm output chunks riêng vì không đi qua composer effect; các vật liệu built-in giữ pipeline mặc định. Toàn cây, kể cả bóng gốc, depth-test với quà và địa hình.

Preview phục vụ web tĩnh tại cổng 3000. Bản tải về phải giữ đầy đủ tài nguyên và chạy được qua HTTP server thông thường.
