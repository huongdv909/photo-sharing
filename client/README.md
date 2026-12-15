# Photo Sharing App — Frontend

Frontend React sử dụng `fetchModel` trong `src/lib/fetchModelData.js` để lấy dữ liệu từ Express backend. Các component không đọc dữ liệu mẫu trực tiếp từ trình duyệt.

Frontend mặc định gọi `http://localhost:8081`, vì vậy không cần tạo `client/.env` khi chạy local theo cấu hình mặc định. Nếu backend chạy tại địa chỉ khác, tạo `client/.env` từ `.env.example` và đặt `REACT_APP_API_URL` tương ứng.

Hướng dẫn chạy toàn bộ ứng dụng nằm trong `../README.md`.
