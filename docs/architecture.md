# Kiến trúc Hệ thống & Luồng màn hình chính — BBTicket

## 1. Kiến trúc tổng thể (System Architecture)

BBTicket được thiết kế theo mô hình **Client–Server (SPA + RESTful API)** với xác thực không trạng thái (**Stateless JWT**) và tích hợp dịch vụ AI từ **Google Gemini API (`gemini-2.5-flash`)**.

```mermaid
flowchart LR
    subgraph Client["Frontend SPA (Vercel)"]
        UI["React 18 + TypeScript + Tailwind CSS"]
        QRGen["qrcode.react (Tạo QR E-Ticket)"]
        QRScan["html5-qrcode (Quét QR Camera)"]
    end

    subgraph Server["Backend REST API (Render / Railway)"]
        Sec["Spring Security + JWT + BCrypt"]
        API["Spring Boot 3.x (Java 17) Controllers & Services"]
        Tx["@Transactional (Chống Overselling & Quét trùng)"]
    end

    subgraph Data["Cơ sở dữ liệu & AI"]
        DB[("PostgreSQL / MySQL 8 (8 bảng chuẩn hóa)")]
        AI["Google Gemini API (gemini-2.5-flash)"]
    end

    UI -->|"HTTPS + Bearer JWT"| Sec
    QRScan -->|"POST /api/checkin/verify"| Sec
    Sec --> API
    API --> Tx
    Tx --> DB
    API -->|"Prompt + Context / JSON"| AI
    API -->|"Ticket QR Token"| QRGen
```

---

## 2. Cơ chế kỹ thuật trọng tâm

1. **Chống bán quá số lượng vé (Anti-Overselling)**:
   - Giao dịch đặt vé chạy trong `@Transactional`.
   - Cập nhật tồn kho nguyên tử theo điều kiện: `remaining_quantity >= requested_quantity` trước khi phát hành `Order` và `Ticket`.
2. **Chống quét vé trùng lặp (Atomic Check-in)**:
   - Endpoint `POST /api/checkin/verify` cập nhật trạng thái vé nguyên tử từ `VALID` sang `CHECKED_IN` trong 1 câu lệnh có điều kiện và lưu lịch sử vào `checkin_logs`.
   - Hỗ trợ nhập mã vé dự phòng (`ticket_code` / `qr_token`) nếu camera gặp điều kiện thiếu sáng.
3. **Phân quyền theo vai trò (RBAC)**:
   - `ATTENDEE` (Người tham dự): Khám phá sự kiện, đặt vé, xem "Vé của tôi" (`/my-tickets`), gửi khảo sát.
   - `ORGANIZER` (Ban tổ chức): Quản lý sự kiện & hạng vé, quét QR check-in, xem thống kê doanh thu/check-in, dùng Trợ lý AI.
   - `ADMIN` (Quản trị viên): Quản lý danh mục, kiểm duyệt sự kiện công khai, khóa/mở tài khoản người dùng.
4. **Độ tin cậy dịch vụ AI (Gemini API)**:
   - Backend thiết lập timeout hợp lý khi gọi `gemini-2.5-flash`; Frontend hiển thị trạng thái chờ và thông báo fallback rõ ràng nếu AI phản hồi chậm hoặc gián đoạn.

---

## 3. Phác thảo luồng màn hình chính theo vai trò

### 3.1. Luồng Khách & Người tham dự (Attendee)

```mermaid
flowchart TD
    Home["Trang chủ (/) - Khám phá theo danh mục"] --> Explore["Tìm kiếm & Lọc sự kiện (/events)"]
    Explore --> Detail["Chi tiết sự kiện (/events/:slug) - Chọn hạng vé & số lượng"]
    Detail -->|"Chưa đăng nhập"| Login["Đăng nhập (/login) / Đăng ký (/register)"]
    Login --> Detail
    Detail -->|"Đã đăng nhập"| Checkout["Thanh toán mô phỏng (/checkout) - QR chuyển khoản giả lập"]
    Checkout -->|"Xác nhận thanh toán"| MyTickets["Vé của tôi (/my-tickets) - Render QR E-Ticket"]
    MyTickets -->|"Sau sự kiện"| Survey["Gửi khảo sát đánh giá (/events/:id/survey)"]
    Home --> Profile["Hồ sơ cá nhân (/profile)"]
```

### 3.2. Luồng Ban tổ chức (Organizer)

```mermaid
flowchart TD
    OrgDash["Dashboard Ban tổ chức (/organizer/dashboard) - Doanh thu, tiến độ vé, tỷ lệ check-in"] --> Manage["Quản lý sự kiện (/organizer/events)"]
    Manage --> CreateEdit["Tạo / Sửa sự kiện & Hạng vé động (/organizer/events/new)"]
    OrgDash --> Checkin["Quét QR Check-in (/organizer/checkin) - Camera html5-qrcode + Mã dự phòng"]
    OrgDash --> AiTools["Trợ lý AI (/organizer/ai)"]
    AiTools --> AiEmail["Soạn Email mời / nhắc lịch cá nhân hóa"]
    AiTools --> AiSummary["Tổng hợp báo cáo khảo sát sau sự kiện"]
```

### 3.3. Luồng Quản trị viên (Admin)

```mermaid
flowchart TD
    AdminDash["Admin Dashboard (/admin/dashboard)"] --> AdminCat["Quản lý Danh mục sự kiện (/admin/categories)"]
    AdminDash --> AdminEvents["Kiểm duyệt Sự kiện công khai (/admin/events)"]
    AdminDash --> AdminUsers["Quản lý Tài khoản người dùng (/admin/users)"]
```
