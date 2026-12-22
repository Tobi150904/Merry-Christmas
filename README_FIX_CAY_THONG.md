# Festgift — bản sửa cây thông, lớp màu và tương tác

Bản này sửa trực tiếp mã trong `festgift-source2-3d-fixed.zip`; giữ nguyên `config.json`, ảnh, nhạc, font và phong cách của project. Không cần backend hoặc API Festgift.

## Một cây duy nhất trong nền 3D

Đã bỏ factory cây cũ `Mg` và nhánh khởi tạo của nó trong `js/gs/main.js`, đồng thời bỏ các hàm thân/hạt phụ cũ `pS`, `dS`, `mS`. Không dùng cách dựng rồi ẩn cây cũ.

Cây xanh đậm dùng chính factory `v0`, ảnh `tree-body.webp`, mask, profile và vật liệu từ cảnh cây trong bundle `nm`. Factory chạy với context Three.js, camera, renderer và vòng lặp của nền `gs`. Tất cả thành phần thân, mask, sao, đèn, quầng và hạt nằm trong một root của nền 3D tại x=0,z=0. Đáy ảnh được tính từ profile để chạm mặt tuyết, cạnh các hộp quà có sẵn.

Hiệu ứng hạt tụ cây dùng lại `Qm`/`g0` trên hệ hạt riêng của cây, không chiếm hệ hạt của các cảnh chữ tiếp theo. Luồng thông thường không tạo cây ở màn khóa hoặc lau sương. Barrier của chuyển cảnh chờ toàn bộ tween gió tuyết 2,2 giây hoàn tất rồi mới tạo cây; trong animation tạo cây, hạt chạy từ cụm tuyết lên đúng hình cây và hoàn tất trước khi `showBody()` reveal bóng/thân cây. Vì vậy thứ tự là gió tuyết → hạt tạo hình cây → bóng/thân cây, không còn hiện bóng trước hạt. Cây không bị fade/dispose khi bấm tiếp. Link bắt đầu ở các cảnh sau cây vẫn khởi tạo đúng cây này. Tắt `enableTree` thì không tự tạo cây.

Tài nguyên cây gốc là ảnh có alpha đặt trong không gian 3D (2.5D), không phải mô hình lá kín 360°. Bản sửa giữ đúng tài nguyên này, dùng billboard theo camera cho thân/mask và đồng bộ trang trí khi kéo xoay nền.

## Sửa lớp màu

Canvas `#webglCanvas` không còn `opacity:.55` hoặc `mix-blend-mode:screen`. Renderer dùng alpha thật, clear alpha=0 và không vẽ thêm bầu trời đục lên nền 3D. Bloom và vật liệu additive được xử lý alpha riêng để có ánh sáng mà không phủ vùng đen/hình vuông lên nền. Thư, quả cầu và popup vẫn giữ các lớp DOM riêng vốn có.

Pass cuối chuyển màu linear sang sRGB. Shader tùy biến của cây cũng thực hiện bước xuất màu và tone mapping khi chạy trực tiếp trong renderer nền. Bóng gốc cây có depth test để không phủ xuyên các hộp quà phía trước.

## Sửa thiệp lời chúc

Canvas hiệu ứng vẫn cho thao tác kéo nền đi xuyên xuống OrbitControls. Listener chọn thiệp nhận sự kiện pointer thật trên các canvas, không chọn xuyên nút hoặc popup. Raycast dùng kích thước thực của canvas; bỏ thao tác kéo quá 8 CSS px, hủy pointer và đa chạm. Listener được gỡ khi rời cảnh.

## Bỏ Santa lớn trùng lặp

Không khởi tạo Santa/tuần lộc vàng lớn từ `Td` và không thêm ảnh `.fn-sleigh` trùng ở finale. Santa có sẵn trong scene nền vẫn được giữ; finale không còn tắt canvas nền. Hộp quà rơi chuyển sang quả cầu ký ức vẫn được giữ với quỹ đạo độc lập, không phụ thuộc Santa lớn.

Hai ảnh `orn-4.webp`, `orn-6.webp` thiếu trong thư mục `xmas` được lấy từ đúng ảnh sẵn có trong `assets/gs/tree`, không thêm ảnh mới.

## Chạy bản web

Giải nén, mở terminal trong thư mục có `index.html` và chạy:

```bash
python3 -m http.server 3000
```

Mở `http://localhost:3000`. Không mở bằng `file://` vì project dùng ES modules, `fetch` và WebGL. Khi thay bản trên hosting cũ, tải lại không dùng cache; URL bundle đã có tham số phiên bản mới.

Không cần Node.js chỉ để chạy web. Để tạo bản deploy tĩnh: `npm run build`, rồi dùng nội dung thư mục `dist/`.

## Kiểm thử có thể chạy lại

```bash
npm ci
CHROMIUM_PATH=/usr/bin/chromium npm test
```

Bộ test ở `tests/regression.cjs`, dùng click/touch thật, không dùng hàm chọn thiệp giả. Kiểm tra màn khóa/lau sương không cây, xác nhận sau 1 giây storm cây vẫn chưa tồn tại, cây chỉ xuất hiện sau khi storm hoàn tất, thắp sáng, cây được giữ qua các cảnh, từng người gửi thiệp, kéo nền không mở nhầm, thư, quả cầu, finale, điện thoại và xoay chiều. Test cũng quét source và chặn request/navigation ra ngoài `BASE_URL`. Ảnh/chẩn đoán được ghi vào `test-results/`. Đặt `CHROMIUM_PATH` trỏ đến Chromium/Chrome trên máy bạn; có thể đổi `BASE_URL`, `TEST_OUTPUT` bằng biến môi trường.

Công cụ chỉ đọc `window.__festgiftInspect()` trả trạng thái scene/cây và vị trí thiệp trên màn hình để kiểm thử click đúng đối tượng đang chuyển động; không đổi trạng thái hoặc bỏ qua giao diện.

Trong môi trường không có GPU, test dùng DPR=0.75 để giảm chi phí render, còn viewport CSS và tọa độ thao tác giữ nguyên. Có thể đặt `TEST_DPR=1`. Chạy lại riêng finale và điện thoại bằng `TEST_SCOPE=end-mobile TEST_OUTPUT=test-results/end-mobile npm test`. Đây là mô phỏng Chromium có touch; không thay thế thử trực tiếp trên iPhone/Android thật.
