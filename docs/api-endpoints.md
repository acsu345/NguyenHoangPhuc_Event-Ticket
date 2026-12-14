# Đặc tả RESTful API Endpoints — BBTicket

Base URL: `/api`  
Định dạng dữ liệu: `application/json`  
Xác thực: `Authorization: Bearer <JWT_TOKEN>` (với các endpoint yêu cầu đăng nhập)

---

## 1. Xác thực & Hồ sơ cá nhân (`/api/auth`, `/api/users`)

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Đăng ký tài khoản mới (`ATTENDEE` hoặc `ORGANIZER`), mã hóa BCrypt |
| `POST` | `/api/auth/login` | Public | Đăng nhập, trả về JWT Token và thông tin người dùng |
| `GET` | `/api/users/me` | Authenticated | Lấy thông tin hồ sơ cá nhân hiện tại |
| `PUT` | `/api/users/me` | Authenticated | Cập nhật họ tên, số điện thoại, avatar |

---

## 2. Khám phá Sự kiện & Danh mục (`/api/categories`, `/api/events`)

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categories` | Public | Lấy danh sách danh mục sự kiện đang hoạt động |
| `GET` | `/api/events` | Public | Danh sách sự kiện đã duyệt; hỗ trợ lọc `keyword`, `categoryId`, `location`, `fromDate`, `toDate`, `minPrice`, `maxPrice`, phân trang |
| `GET` | `/api/events/{id}` | Public | Xem chi tiết sự kiện và danh sách hạng vé (`Early Bird`, `Standard`, `VIP`, `Miễn phí`) |

---

## 3. Đặt vé, Thanh toán mô phỏng & Vé điện tử (`/api/orders`, `/api/tickets`)

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | Authenticated | Tạo đơn đặt vé (`@Transactional` kiểm tra tồn kho & giới hạn mỗi đơn) |
| `POST` | `/api/orders/{id}/confirm-payment` | Authenticated | Xác nhận thanh toán mô phỏng, trừ tồn kho nguyên tử và tự động sinh E-Ticket QR |
| `GET` | `/api/orders/my` | Authenticated | Danh sách đơn hàng của người dùng hiện tại |
| `GET` | `/api/tickets/my` | Authenticated | Danh sách vé điện tử kèm `qr_token` để hiển thị tại `/my-tickets` |

---

## 4. Cổng Ban tổ chức & Check-in QR (`/api/organizer`, `/api/checkin`)

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/organizer/events` | ORGANIZER | Danh sách sự kiện do Ban tổ chức sở hữu |
| `POST` | `/api/organizer/events` | ORGANIZER | Tạo sự kiện mới kèm cấu hình danh sách hạng vé động |
| `PUT` | `/api/organizer/events/{id}` | ORGANIZER | Cập nhật thông tin sự kiện & hạng vé |
| `GET` | `/api/organizer/events/{id}/stats` | ORGANIZER | Thống kê doanh thu, tiến độ bán vé theo hạng, tỷ lệ check-in thực tế |
| `POST` | `/api/checkin/verify` | ORGANIZER / ADMIN | Xác thực check-in qua `qr_token` hoặc `ticket_code` (cập nhật nguyên tử chống quét trùng) |
| `GET` | `/api/organizer/events/{id}/checkin-logs` | ORGANIZER | Xem lịch sử check-in của sự kiện |

---

## 5. Khảo sát & Trợ lý AI (`/api/surveys`, `/api/ai`)

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/surveys` | Authenticated | Người tham dự gửi đánh giá tự do (rating + comment) sau sự kiện |
| `GET` | `/api/surveys/event/{eventId}` | ORGANIZER | Xem danh sách phản hồi khảo sát của sự kiện |
| `POST` | `/api/ai/compose-invitation` | ORGANIZER | Gọi Gemini (`gemini-2.5-flash`) soạn tiêu đề & nội dung email mời/nhắc lịch cá nhân hóa |
| `POST` | `/api/ai/summarize-feedback/{eventId}` | ORGANIZER | Gọi Gemini tổng hợp phản hồi khảo sát thành báo cáo cấu trúc (mức hài lòng, điểm nổi bật, tồn đọng, đề xuất) |

---

## 6. Quản trị hệ thống (`/api/admin`)

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/categories` | ADMIN | Tạo danh mục sự kiện mới |
| `PUT` | `/api/admin/categories/{id}` | ADMIN | Cập nhật danh mục sự kiện |
| `DELETE` | `/api/admin/categories/{id}` | ADMIN | Vô hiệu hóa / xóa danh mục |
| `GET` | `/api/admin/events` | ADMIN | Xem tất cả sự kiện (lọc theo trạng thái chờ duyệt / đã duyệt) |
| `PATCH` | `/api/admin/events/{id}/status` | ADMIN | Phê duyệt (`APPROVED`) hoặc từ chối (`REJECTED`) sự kiện công khai |
| `GET` | `/api/admin/users` | ADMIN | Danh sách tài khoản người dùng |
| `PATCH` | `/api/admin/users/{id}/status` | ADMIN | Khóa (`LOCKED`) hoặc mở khóa (`ACTIVE`) tài khoản người dùng |
