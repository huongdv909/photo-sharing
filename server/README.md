# Photo Sharing App — Backend

Backend Express + Mongoose dùng MongoDB local theo cấu hình mặc định:

```text
mongodb://127.0.0.1:27017/photoSharing
```

Không bắt buộc tạo `server/.env` khi chạy local mặc định. Nếu cần thay đổi URI, cổng hoặc session secret, sao chép `.env.example` thành `.env` và điều chỉnh giá trị.

Từ thư mục gốc project:

```powershell
npm install
npm run load-db
npm run server
```

Chi tiết các chức năng Lab 2, Final Project, API và cách chạy frontend nằm trong `../README.md`.
