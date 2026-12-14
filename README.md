# BBTicket — Hệ thống Quản lý Sự kiện, Bán vé QR & Trợ lý AI

Nền tảng web quản lý sự kiện và phát hành vé điện tử QR (mô hình Ticketbox / 1Zone), tích hợp kiểm soát cổng bằng mã QR thời gian thực và Trợ lý AI (Google Gemini `gemini-2.5-flash`).

## 1. Công nghệ sử dụng

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, `qrcode.react`, `html5-qrcode`
- **Backend**: Spring Boot 3.x (Java 17), Spring Security (Stateless JWT + BCrypt), Spring Data JPA (`@Transactional`)
- **Cơ sở dữ liệu**: PostgreSQL 15+ / MySQL 8 (8 bảng chuẩn hóa)
- **Trợ lý AI**: Google Gemini API (`gemini-2.5-flash`)
- **Deploy**: Vercel (Frontend), Render / Railway (Backend & Database)

## 2. Cấu trúc thư mục

```text
BBTicket/
├── backend/       # Spring Boot 3 RESTful API
├── frontend/      # React 18 + TypeScript + Vite SPA
├── database/      # schema.sql (8 bảng) & seed.sql (dữ liệu mẫu)
└── docs/          # Tài liệu kiến trúc, ERD 8 bảng, đặc tả API, SRS & báo cáo
```

## 3. Hướng dẫn cài đặt nhanh (Local)

### Bước 1: Khởi tạo Cơ sở dữ liệu
1. Tạo database tên `bbticket` trong PostgreSQL.
2. Chạy script khởi tạo 8 bảng và dữ liệu mẫu ban đầu:
   - [database/schema.sql](database/schema.sql)
   - [database/seed.sql](database/seed.sql)

### Bước 2: Cấu hình & Chạy Backend
```bash
cd backend
cp .env.example .env
# Cập nhật DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET, GEMINI_API_KEY
mvn spring-boot:run
```

### Bước 3: Cấu hình & Chạy Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## 4. Tài liệu tham khảo nội bộ
- [Kiến trúc & Luồng màn hình chính](docs/architecture.md)
- [Thiết kế ERD 8 bảng chuẩn hóa](docs/erd-database.md)
- [Đặc tả RESTful API Endpoints](docs/api-endpoints.md)
- [Hướng dẫn kết nối CI/CD (GitHub Actions, Render, Vercel)](docs/ci-cd-setup.md)
