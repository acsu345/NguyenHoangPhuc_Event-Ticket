# BBTicket — Hệ thống Quản lý Sự kiện, Bán vé QR & Trợ lý AI

Nền tảng web quản lý sự kiện và phát hành vé điện tử QR (mô hình Ticketbox / 1Zone), tích hợp kiểm soát cổng bằng mã QR thời gian thực (`@Transactional` + atomic update) và Trợ lý AI (**Google Gemini `gemini-2.5-flash`**).

## 1. Công nghệ sử dụng

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, `qrcode.react`, `html5-qrcode`
- **Backend**: Spring Boot 3.3.5 (Java 17), Spring Security (Stateless JWT + BCrypt), Spring Data JPA, OpenAPI/Swagger
- **Cơ sở dữ liệu**: PostgreSQL 15+ (8 bảng chuẩn hóa trong [database/schema.sql](database/schema.sql))
- **Trợ lý AI**: Google Gemini API (`gemini-2.5-flash`) kèm cơ chế fallback tiếng Việt khi gián đoạn
- **CI/CD & Deploy**: GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml), [.github/workflows/cd.yml](.github/workflows/cd.yml)), Docker Compose, Render (`render.yaml`), Vercel (`frontend/vercel.json`)

## 2. Cấu trúc thư mục

```text
BBTicket/
├── backend/       # Spring Boot 3 RESTful API (Port 8080)
├── frontend/      # React 18 + TypeScript + Vite SPA (Port 5173 / Nginx 80)
├── database/      # schema.sql (8 bảng) & seed.sql (8 sự kiện mẫu, 22 khảo sát)
├── docs/          # Tài liệu kiến trúc, ERD 8 bảng, đặc tả API, CI/CD & tiến độ Excel
├── docker-compose.yml
└── render.yaml
```

## 3. Hướng dẫn cài đặt nhanh

### Cách 1: Chạy nhanh toàn bộ bằng Docker Compose
```bash
cp .env.example .env
# Cập nhật JWT_SECRET, DB_PASSWORD và GEMINI_API_KEY (tùy chọn)
docker compose --profile frontend up -d --build
```
- Frontend Web: `http://localhost`
- Backend Swagger UI: `http://localhost:8080/swagger-ui.html`
- Healthcheck: `http://localhost:8080/api/health`

### Cách 2: Chạy thủ công Local (Dev)

#### Bước 1: Khởi tạo Cơ sở dữ liệu PostgreSQL
1. Tạo database tên `bbticket` trong PostgreSQL.
2. Chạy script khởi tạo 8 bảng và dữ liệu mẫu (8 sự kiện, 22 khảo sát):
   - [database/schema.sql](database/schema.sql)
   - [database/seed.sql](database/seed.sql)

#### Bước 2: Cấu hình & Chạy Backend (Java 17)
```bash
cd backend
cp .env.example .env
# Cập nhật DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET, GEMINI_API_KEY
mvn spring-boot:run
```

#### Bước 3: Cấu hình & Chạy Frontend (Node 22)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## 4. Tài khoản Demo & Phân luồng đăng nhập

Tài khoản mẫu trong `database/seed.sql` sử dụng mật khẩu mặc định `123456`:

| Vai trò | Đường dẫn đăng nhập | Email mẫu |
| :--- | :--- | :--- |
| **Người tham dự (`ATTENDEE`)** | `/login` (hoặc đăng ký tại `/register`) | `attendee@bbticket.vn` |
| **Ban tổ chức (`ORGANIZER`)** | `/organizer/login` | `organizer@bbticket.vn` |
| **Quản trị viên (`ADMIN`)** | `/admin/login` (cổng nội bộ tách riêng) | `admin@bbticket.vn` |

## 5. Kiểm thử tự động

```bash
# Backend: Unit test, RBAC, Controller test & 12 Use Case verification
cd backend && mvn -B test

# Frontend: Typecheck & Production Vite build
cd frontend && npm run build
```

## 6. Tài liệu tham khảo nội bộ
- [Kiến trúc & Luồng màn hình chính](docs/architecture.md)
- [Thiết kế ERD 8 bảng chuẩn hóa](docs/erd-database.md)
- [Đặc tả RESTful API Endpoints](docs/api-endpoints.md)
- [Hướng dẫn kết nối CI/CD (GitHub Actions, VPS Docker, Render, Vercel)](docs/ci-cd-setup.md)
- [Bảng theo dõi tiến độ dự án (Excel)](docs/BBTicket_Tien_do_Du_an.xlsx)
