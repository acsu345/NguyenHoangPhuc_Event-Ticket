# Thiết kế Cơ sở dữ liệu (ERD 8 bảng chuẩn hóa) — BBTicket

Hệ quản trị CSDL mục tiêu: **PostgreSQL 15+** (Render / Railway) hoặc **MySQL 8**.  
Tài liệu này mô tả 8 bảng chuẩn hóa nhằm đảm bảo toàn vẹn dữ liệu quan hệ giữa **Người dùng – Danh mục – Sự kiện – Hạng vé – Đơn hàng – Vé điện tử QR – Lịch sử Check-in – Khảo sát sau sự kiện**.

---

## 1. Sơ đồ quan hệ thực thể (ERD)

```mermaid
erDiagram
    users ||--o{ events : "tổ chức (organizer_id)"
    categories ||--o{ events : "phân loại (category_id)"
    events ||--o{ ticket_types : "có nhiều hạng vé"
    users ||--o{ orders : "đặt mua (user_id)"
    events ||--o{ orders : "thuộc sự kiện"
    orders ||--o{ tickets : "phát hành vé"
    ticket_types ||--o{ tickets : "thuộc hạng vé"
    events ||--o{ tickets : "thuộc sự kiện"
    users ||--o{ tickets : "sở hữu (attendee_id)"
    tickets ||--o{ checkin_logs : "lịch sử quét"
    events ||--o{ checkin_logs : "tại sự kiện"
    users ||--o{ checkin_logs : "nhân sự quét (staff_id)"
    events ||--o{ survey_feedbacks : "nhận đánh giá"
    users ||--o{ survey_feedbacks : "người gửi"

    users {
        bigint id PK
        varchar full_name
        varchar email UK
        varchar password_hash
        varchar phone
        varchar avatar_url
        varchar role "ATTENDEE | ORGANIZER | ADMIN"
        varchar status "ACTIVE | LOCKED"
        timestamp created_at
        timestamp updated_at
    }

    categories {
        bigint id PK
        varchar name UK
        varchar slug UK
        text description
        varchar icon
        boolean is_active
        timestamp created_at
    }

    events {
        bigint id PK
        bigint organizer_id FK
        bigint category_id FK
        varchar title
        varchar slug UK
        text description
        varchar banner_url
        varchar location
        varchar address
        timestamp start_time
        timestamp end_time
        varchar status "DRAFT | PENDING | APPROVED | REJECTED | CANCELLED"
        timestamp created_at
        timestamp updated_at
    }

    ticket_types {
        bigint id PK
        bigint event_id FK
        varchar name "Early Bird | Standard | VIP | Free"
        varchar description
        numeric price
        int total_quantity
        int remaining_quantity
        int max_per_order
        timestamp sale_start_at
        timestamp sale_end_at
        timestamp created_at
    }

    orders {
        bigint id PK
        bigint user_id FK
        bigint event_id FK
        varchar order_code UK
        varchar buyer_name
        varchar buyer_email
        varchar buyer_phone
        numeric total_amount
        varchar payment_method
        varchar status "PENDING | PAID | CANCELLED | EXPIRED"
        timestamp paid_at
        timestamp created_at
    }

    tickets {
        bigint id PK
        bigint order_id FK
        bigint ticket_type_id FK
        bigint event_id FK
        bigint attendee_id FK
        varchar ticket_code UK
        varchar qr_token UK
        varchar status "VALID | CHECKED_IN | CANCELLED"
        timestamp checked_in_at
        timestamp created_at
    }

    checkin_logs {
        bigint id PK
        bigint ticket_id FK
        bigint event_id FK
        bigint staff_id FK
        varchar input_code
        varchar scan_method "CAMERA | MANUAL"
        varchar result "SUCCESS | DUPLICATE | INVALID"
        varchar note
        timestamp scanned_at
    }

    survey_feedbacks {
        bigint id PK
        bigint event_id FK
        bigint user_id FK
        smallint rating "1..5"
        text comment
        timestamp submitted_at
    }
```

---

## 2. Danh sách 8 bảng & Ràng buộc toàn vẹn

| STT | Tên bảng | Vai trò chính | Ràng buộc nổi bật |
| :-: | :--- | :--- | :--- |
| 1 | `users` | Lưu tài khoản Khách/Người tham dự, Ban tổ chức, Admin | `email` UNIQUE, `role` & `status` CHECK |
| 2 | `categories` | Lưu 5+ danh mục sự kiện (Âm nhạc, Workshop, Công nghệ, Thể thao, Nghệ thuật) | `name`, `slug` UNIQUE |
| 3 | `events` | Lưu thông tin sự kiện do Ban tổ chức tạo & Admin duyệt | `end_time > start_time`, FK `organizer_id`, `category_id` |
| 4 | `ticket_types` | Lưu các hạng vé linh hoạt cho từng sự kiện | `remaining_quantity >= 0`, `remaining_quantity <= total_quantity` |
| 5 | `orders` | Lưu thông tin đơn đặt vé & thanh toán mô phỏng | `order_code` UNIQUE, `total_amount >= 0` |
| 6 | `tickets` | Lưu từng E-Ticket gắn mã định danh QR duy nhất | `ticket_code`, `qr_token` UNIQUE, trạng thái `VALID / CHECKED_IN` |
| 7 | `checkin_logs` | Nhật ký mọi lần quét QR (thành công, trùng lặp, không hợp lệ) | Lưu `scan_method` (`CAMERA` / `MANUAL`), `result` |
| 8 | `survey_feedbacks` | Lưu đánh giá tự do sau sự kiện để AI tổng hợp báo cáo | `rating` 1–5, UNIQUE `(event_id, user_id)` |

---

## 3. Chiến lược xử lý giao dịch đồng thời

- **Chống Overselling khi đặt vé**: Thực hiện trong `@Transactional` với câu lệnh cập nhật nguyên tử:
  ```sql
  UPDATE ticket_types
  SET remaining_quantity = remaining_quantity - :qty
  WHERE id = :ticketTypeId AND remaining_quantity >= :qty;
  ```
  Nếu số dòng bị ảnh hưởng = `0`, hệ thống rollback toàn bộ giao dịch và trả lỗi hết vé (`TicketSoldOutException`).
- **Chống quét trùng lặp khi Check-in**:
  ```sql
  UPDATE tickets
  SET status = 'CHECKED_IN', checked_in_at = CURRENT_TIMESTAMP
  WHERE qr_token = :qrToken AND event_id = :eventId AND status = 'VALID';
  ```
  Chỉ lần quét đầu tiên cập nhật thành công; các lần quét sau trả về cảnh báo `DUPLICATE` và ghi nhận vào `checkin_logs`.
