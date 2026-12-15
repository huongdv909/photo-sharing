# Photo Sharing App — Lab 2 + Final Project

Project React + Express + MongoDB hoàn thiện từ bài Lab 2. Frontend gọi REST API; backend sử dụng Mongoose để truy vấn MongoDB. Ứng dụng chạy local, không bắt buộc dùng MongoDB Atlas.

## 1. Công nghệ và cấu trúc

- Frontend: React 18, React Router, Material UI.
- Backend: Node.js, Express, express-session, Multer.
- Database: MongoDB local, kết nối bằng Mongoose.
- Ảnh: lưu trong `server/images` và được phục vụ qua `/images` (chỉ người đã đăng nhập mới truy cập được).

```text
photo-sharing-lab2-final/
├── client/                     # React frontend
│   └── src/
│       ├── components/
│       │   ├── LoginRegister/   # Đăng nhập và đăng ký
│       │   ├── TopBar/          # Hiển thị trạng thái, đăng xuất, tải ảnh
│       │   ├── UserList/
│       │   ├── UserDetail/
│       │   ├── UserPhotos/      # Hiển thị ảnh và thêm bình luận
│       │   └── UserComments/    # Lab 2 Extra Credit
│       ├── context/AuthContext.js
│       └── lib/fetchModelData.js
├── server/
│   ├── auth/                    # Băm và kiểm tra mật khẩu
│   ├── db/                      # Mongoose models, kết nối và nạp dữ liệu
│   ├── images/                   # Ảnh mẫu và ảnh người dùng tải lên
│   ├── routes/                   # REST API
│   └── index.js
├── package.json
└── README.md
```

## 2. Yêu cầu cài đặt

- Node.js 18 trở lên và npm.
- MongoDB Community Server chạy trên máy local.
- Trình duyệt hiện đại.

Không cần tài khoản MongoDB Atlas. Cấu hình mặc định sử dụng:

```text
mongodb://127.0.0.1:27017/photoSharing
```

Trên Windows, sau khi cài MongoDB Community Server, kiểm tra dịch vụ MongoDB trong `Services`. Có thể mở PowerShell với quyền Administrator và chạy:

```powershell
net start MongoDB
```

Nếu dịch vụ đã chạy, Windows có thể thông báo dịch vụ đang hoạt động; không cần khởi động lại.

## 3. Cài đặt project

Mở PowerShell tại thư mục gốc `photo-sharing-lab2-final`:

```powershell
npm install
```

Ứng dụng đã có cấu hình mặc định trỏ đến MongoDB local, vì vậy có thể chạy mà không cần tạo file `.env`. Nếu muốn đổi cổng hoặc URI MongoDB, tạo `server/.env` bằng cách sao chép `server/.env.example`, sau đó chỉnh `DB_URL`, `PORT`, `CORS_ORIGIN` và `SESSION_SECRET`.

Frontend mặc định gọi backend tại `http://localhost:8081`, nên không cần tạo `.env` riêng cho frontend khi chạy local mặc định. Nếu backend chạy ở địa chỉ khác, tạo `client/.env` với nội dung:

```env
REACT_APP_API_URL=http://localhost:8081
```

Sau khi thay đổi file `.env` của frontend, cần khởi động lại React.

## 4. Khởi tạo MongoDB và dữ liệu mẫu

Đảm bảo MongoDB đang chạy, sau đó mở terminal tại thư mục gốc và chạy:

```powershell
npm run load-db
```

Lệnh này xóa dữ liệu hiện có trong các collection `Users`, `Photos`, `SchemaInfo`, rồi nạp lại 6 người dùng và ảnh/bình luận mẫu. Đây là bước khởi tạo dữ liệu, **không chạy lại khi đang có dữ liệu người dùng cần giữ**, vì lệnh sẽ xóa dữ liệu cũ.

Tài khoản mẫu sau khi nạp dữ liệu:

| Login name | Password |
|---|---|
| `ian` | `password123` |
| `ellen` | `password123` |
| `peregrin` | `password123` |
| `rey` | `password123` |
| `april` | `password123` |
| `john` | `password123` |

Mỗi tài khoản được tạo một mã băm mật khẩu riêng bằng `scrypt`; mật khẩu không được lưu dạng văn bản thuần.

## 5. Chạy ứng dụng local

Cần mở hai terminal tại thư mục gốc project.

**Terminal 1 — chạy backend:**

```powershell
npm run server
```

Backend kết nối MongoDB và lắng nghe tại `http://localhost:8081`.

**Terminal 2 — chạy frontend:**

```powershell
npm start
```

Mở `http://localhost:3000` trên trình duyệt. Khi chưa đăng nhập, ứng dụng hiển thị Login/Register và không tải danh sách người dùng. Sau khi đăng nhập, danh sách người dùng và các trang ảnh mới được hiển thị.

## 6. Chức năng hoàn thiện

### Lab 2 — Backend và MongoDB

- `GET /user/list`: chỉ trả `_id`, `first_name`, `last_name`.
- `GET /user/:id`: trả thông tin chi tiết đúng các trường yêu cầu.
- `GET /photosOfUser/:id`: trả ảnh của người dùng cùng bình luận và thông tin tối thiểu của người viết.
- `fetchModelData.js`: gửi yêu cầu tới backend, đọc JSON, xử lý lỗi HTTP/network và gửi cookie phiên đăng nhập.
- `UserList`, `UserDetail`, `UserPhotos`: lấy dữ liệu từ API thay vì đọc trực tiếp dữ liệu mẫu.
- Extra Credit: hiển thị số ảnh và số bình luận do từng người dùng viết; mở trang tổng hợp bình luận và điều hướng về ảnh tương ứng.

### Final Project — Problem 1: Login

- `POST /admin/login`: kiểm tra `login_name` và `password`, tạo session và trả dữ liệu người dùng an toàn.
- `POST /admin/logout`: hủy session; trả HTTP 400 nếu chưa đăng nhập.
- `GET /admin/me`: khôi phục trạng thái đăng nhập sau khi tải lại trang.
- Toolbar hiển thị `Please Login` khi chưa đăng nhập; sau đăng nhập hiển thị `Hi <firstname>` và nút `Logout`.
- Khi chưa đăng nhập, các đường dẫn nội bộ/deep link được chuyển về LoginRegister và danh sách người dùng không được tải.
- Các API dữ liệu và ảnh yêu cầu session hợp lệ.

### Final Project — Problem 2: Comments

- `POST /commentsOfPhoto/:photo_id`: thêm bình luận với nội dung, người viết là tài khoản đang đăng nhập và thời gian tạo.
- Bình luận rỗng bị từ chối với HTTP 400.
- Giao diện cập nhật bình luận ngay sau khi API trả về thành công.

### Final Project — Problem 3: Photo Uploading

- Toolbar có nút `Add Photo` khi người dùng đã đăng nhập.
- `POST /photos/new`: nhận ảnh dạng `multipart/form-data`, sinh tên tệp duy nhất, lưu file vào `server/images` và tạo Photo trong MongoDB.
- Ảnh được kiểm tra định dạng và giới hạn dung lượng 10 MB.
- Sau khi tải lên thành công, ứng dụng chuyển tới trang ảnh của người đang đăng nhập và tải lại danh sách.

### Final Project — Problem 4: Registration and Passwords

- `POST /user`: đăng ký tài khoản với `login_name`, `password`, `first_name`, `last_name`, `location`, `description`, `occupation`.
- Kiểm tra tên đăng nhập chưa tồn tại và các trường bắt buộc không rỗng.
- Giao diện có hai ô nhập mật khẩu và chỉ gửi yêu cầu khi hai mật khẩu trùng nhau.
- Trường mật khẩu sử dụng kiểu password; backend băm mật khẩu bằng `scrypt` trước khi lưu.
- Khi đăng ký thành công, giao diện thông báo và xóa các trường đăng ký.

Lưu ý: `POST /user` được cho phép khi chưa đăng nhập để người dùng mới có thể đăng ký. Các API dữ liệu khác vẫn yêu cầu session. Đây là ngoại lệ cần thiết để chức năng đăng ký công khai hoạt động.

## 7. API chính

| Method | Endpoint | Chức năng |
|---|---|---|
| POST | `/admin/login` | Đăng nhập |
| POST | `/admin/logout` | Đăng xuất |
| GET | `/admin/me` | Khôi phục phiên hiện tại |
| POST | `/user` | Đăng ký |
| GET | `/user/list` | Danh sách người dùng |
| GET | `/user/:id` | Chi tiết người dùng |
| GET | `/user/stats` | Thống kê ảnh và bình luận |
| GET | `/photosOfUser/:id` | Ảnh và bình luận của một người dùng |
| POST | `/photos/new` | Tải ảnh lên |
| POST | `/commentsOfPhoto/:photo_id` | Thêm bình luận vào ảnh |
| GET | `/commentsOfUser/:id` | Bình luận do người dùng viết |
| GET | `/images/:file_name` | Lấy tệp ảnh |

Ngoại trừ đăng nhập, đăng xuất và đăng ký công khai, các endpoint yêu cầu cookie session hợp lệ. ID MongoDB không hợp lệ hoặc dữ liệu không tồn tại được trả về với thông báo lỗi phù hợp.

## 8. Kiểm tra sau khi khởi động

1. Mở `http://localhost:3000`; kiểm tra thấy Login/Register và không có danh sách người dùng.
2. Đăng nhập bằng `ian` / `password123`; kiểm tra toolbar có `Hi Ian` và `Logout`.
3. Mở chi tiết người dùng, trang ảnh và trang bình luận; xác nhận dữ liệu lấy từ MongoDB.
4. Thử thêm một bình luận; xác nhận bình luận xuất hiện ngay và bộ đếm comment tăng.
5. Chọn `Add Photo`, tải một ảnh JPG/PNG; xác nhận ảnh xuất hiện trên trang ảnh của tài khoản đang đăng nhập.
6. Đăng xuất; thử mở lại URL ảnh hoặc URL người dùng đã lưu; ứng dụng phải chuyển về Login/Register.
7. Tạo tài khoản mới; thử đăng nhập bằng tài khoản vừa tạo.

Có thể kiểm tra frontend production build bằng:

```powershell
npm run build
```

## 9. Lưu ý an toàn và dữ liệu

- Không đưa `server/.env` lên Git hoặc chia sẻ thông tin bí mật trong connection string.
- File `server/.env` chứa thông tin kết nối Atlas trong bản gốc đã được loại bỏ; ứng dụng dùng URI MongoDB local mặc định nếu chưa tạo file `.env`.
- Session sử dụng MemoryStore mặc định của express-session, phù hợp chạy bài tập trên local; không dùng cấu hình này cho hệ thống production nhiều instance.
- Ảnh tải lên nằm trong `server/images`; sao lưu thư mục này cùng database nếu muốn giữ ảnh người dùng.
