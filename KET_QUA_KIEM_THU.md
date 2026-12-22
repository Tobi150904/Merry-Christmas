# Kết quả kiểm thử bản sửa Festgift

Ngày kiểm tra: 22/12/2026. Bổ sung audit redirect/domain sau các lượt kiểm thử desktop, finale và mobile trước đó.

## Các hạng mục đã đạt

| Hạng mục | Kết quả |
| --- | --- |
| Màn khóa và lau sương | Không có cây trung tâm cũ hoặc cây mới xuất hiện sớm |
| Thứ tự hiệu ứng màn cây | Đã xác nhận và sửa: storm 2,2 giây được await hoàn tất; sau đó timeline là `particles-tree-formed` → `tree-body-reveal-start` → `tree-body-revealed` |
| Sau chuyển cảnh gió tuyết | Chỉ một cây từ factory gốc của cảnh cây, trong nền 3D tại x=0,z=0, cạnh quà |
| Thắp sáng | Click thật vào vùng ngôi sao thực hiện thắp đèn |
| Chuyển sang chữ bay, quả cầu, thiệp, thư và finale | Cây vẫn được giữ, không tạo thêm cây |
| Lớp hiệu ứng | Alpha thật, clear alpha=0, opacity=1, blend normal; không còn cách pha screen/55% |
| Thiệp đang rơi | Mở đúng tên và nguyên văn nội dung, rồi đóng được cả 8 người: Mẹ, Bố, Bà ngoại, Hà, Tùng, Chị Mai, Cả nhóm, Bé Su |
| Kéo nền | Không mở nhầm thiệp |
| Quả cầu ký ức | Hiển thị và nhận tương tác |
| Thư | Mở và hiện phần đọc |
| Finale | Giữ nền 3D; không có sleigh DOM trùng; ẩn/hiện lời chúc hoạt động |
| Mobile 390×844 | Touch thật mở popup thiệp, link vào trực tiếp dùng cùng cây |
| Mobile 844×390 | Đổi viewport không tạo thêm cây; nền và thiệp tiếp tục hiển thị |
| Runtime | Không ghi nhận lỗi JavaScript/shader hoặc HTTP lỗi cho tài nguyên local; test mới chặn request/navigation ngoài BASE_URL |
| Redirect/domain ngoài | Đã xóa khối anti-tamper tự gán location, metadata link sản phẩm, website-info và đường dẫn asset domain; source không còn domain cũ |
| Build | `npm run build` thành công; cú pháp hai bundle và test hợp lệ |
| Tài nguyên gốc | Ảnh, font, CSS và nội dung cảnh giữ nguyên; đổi tên có chủ đích thư mục nhạc sang `assets/audio/`, thay storage helper obfuscated bằng bản local tương đương |
| Cây nền cũ | Không còn định nghĩa factory `Mg`, `pS`, `dS`, `mS` trong bundle nền |

## Cách kiểm tra

Dùng Chromium headless + SwiftShader, viewport desktop 960×640. Test thao tác qua pointer/mouse/touch thật; hàm inspect chỉ đọc vị trí đối tượng để click vào thiệp đang chuyển động. Ảnh được xem lại ở màn cây, thiệp rơi, popup, finale và mobile.

Luồng desktop đã được chạy từ khóa đến finale. Regression mới xác nhận cây không tồn tại trong khi storm còn hoạt động, sau đó xác nhận hạt hoàn tất tạo hình trước khi body reveal bắt đầu. Bài test ban đầu bấm nút ẩn chữ trước khi phần điều khiển finale hiện xong. Sau khi sửa điều kiện chờ của test, phần finale và mobile được chạy lại riêng và đạt. Kết quả được tổng hợp theo từng hạng mục trên cùng phiên bản ứng dụng, không phải log của một lượt chạy duy nhất.

Đây là mô phỏng Chromium có touch và đổi viewport, chưa phải thử trên iPhone/Safari hoặc Android vật lý. DPR kiểm thử là 0.75 để giảm tải software WebGL; kích thước CSS và tọa độ tương tác không đổi. Không thay mức chất lượng mặc định của ứng dụng.

Xem `README_FIX_CAY_THONG.md` để chạy web và chạy lại test. ZIP chứa nguồn, tài nguyên, script build và test; không chứa `node_modules`, `.git` hoặc bản build trùng lặp.
