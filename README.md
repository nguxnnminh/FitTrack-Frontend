# FitTrack Frontend

Khung React 19 và Vite 8. Các lệnh dưới đây đã chạy trên Windows với Node.js 24.24.0 LTS và npm 11.21.3.

| Tác vụ | Lệnh tại thư mục frontend |
| --- | --- |
| Cài dependency theo lockfile | `npm.cmd ci --no-fund --no-audit` |
| Chạy local | `node node_modules/vite/bin/vite.js --strictPort` |
| Build | `npm.cmd run build` |
| Test | `npm.cmd test` |

## Kiểm tra tích hợp với MySQL

Khởi động backend profile `dev` trên `127.0.0.1:8080` theo [README backend](https://github.com/nguxnnminh/FitTrack-Backend/tree/feature/tra-cuu-bai-tap#readme), rồi chạy Vite với `npm.cmd run dev -- --port 5175 --strictPort` và mở `http://127.0.0.1:5175/`. Đăng nhập rồi mở `/bai-tap` để kiểm tra danh mục.  Vite chuyển tiếp yêu cầu kiểm tra trạng thái tới Spring Boot đang kết nối `fittrack_dev`.

`npm.cmd test` dùng phản hồi HTTP mô phỏng. Để chạy kiểm thử MySQL thật trên `fittrack_test`, dùng lệnh Maven và hướng dẫn cấp schema, tài khoản trong README backend.

## Minh họa bài tập

Bản local dùng 131 MP4 từ [workout-free-videos v2.2.0](https://github.com/namnq/workout-free-videos/tree/v2.2.0) và nội dung tiếng Việt của [GymPlan](https://api.galaxy-fitness.com/docs) cho các bài có giấy phép CC0. Các video và ảnh tĩnh nằm trong public/gymplan. Ảnh thiết bị từ [RepDB](https://repdb.co) theo [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).

## Chạy demo từ bản clone

Chọn nhánh `feature/tra-cuu-bai-tap` ở cả hai repo. Khởi động backend profile dev trên cổng 8080. Trong thư mục frontend chạy `npm.cmd ci --no-fund --no-audit` rồi `npm.cmd run dev -- --port 5175 --strictPort`. Mở http://127.0.0.1:5175/, đăng ký và đăng nhập. Vào Bài tập, chọn **Phát minh họa**. Bản clone có sẵn 131 video GymPlan và ảnh tĩnh. Với 15 bài còn lại, vẫn xem được hướng dẫn và nhóm cơ.

### GIF Gym Visual tùy chọn trên máy cá nhân

Bản clone chạy được ngay bằng video GymPlan, không cần tải GIF. Nếu có bộ tệp được phép sử dụng, đặt các cặp ảnh cùng mã trong `public/gymvisual/`, ví dụ `0178.gif` và `0178.jpg`. Giữ nguyên `vi.json` và khởi động lại Vite để nhận diện tệp. Khi có đủ bộ local, 43 bài dùng GIF, trong đó 28 bài có thêm nút **Xem GIF Gym Visual**. Git bỏ qua GIF và ảnh JPG trong thư mục này. Chỉ dùng bộ tệp đó khi chạy local.

ADMIN đăng nhập vào `/quan-tri`, chọn Quản lý bài tập hoặc Xem giao diện người dùng. GIF và JPG đi kèm chỉ có ở bản local.
