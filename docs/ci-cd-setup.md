# Hướng dẫn kết nối CI/CD (GitHub Actions -> Máy ảo VPS / Render / Vercel)

Repository: `https://github.com/acsu345/NguyenHoangPhuc_Event-Ticket`

---

## 1. Luồng CI (`.github/workflows/ci.yml`)

Tự động chạy mỗi khi `push` hoặc mở `pull_request` vào nhánh `main` (hoặc `develop`):
- **Backend CI**: Thiết lập Java 17, chạy `mvn -B test` và đóng gói JAR.
- **Database CI**: Khởi chạy PostgreSQL 15 container và kiểm tra `database/schema.sql` + `database/seed.sql`.
- **Frontend CI**: Kiểm tra TypeScript & build Vite (`npm run build`) ngay khi `frontend/src/main.tsx` có code (từ task `P1-03`).

---

## 2. Deploy tự động lên Máy ảo / VPS qua SSH (`.github/workflows/cd.yml`)

### Bước 1: Chuẩn bị máy ảo (chỉ làm 1 lần)
Đăng nhập vào máy ảo (Ubuntu/Debian) qua Console trên Wiservices Platform hoặc SSH và cài sẵn `git` + `docker` (kèm Docker Compose v2):
```bash
sudo apt-get update && sudo apt-get install -y git curl
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
# Mở lại session SSH hoặc chạy: newgrp docker
```
Đồng thời mở cổng **80** (Frontend/Nginx) và **8080** (Backend API/Swagger) trong mục **Firewall / Security Group** trên trang quản trị máy ảo.

### Bước 2: Thêm Repository Secrets trên GitHub
Vào **GitHub Repo → Settings → Secrets and variables → Actions → New repository secret**, thêm các secret sau:

| Tên Secret | Bắt buộc? | Giá trị |
| :--- | :---: | :--- |
| `VPS_HOST` | Bắt buộc | Public IP của máy ảo (ví dụ `103.xxx.xxx.xxx`) |
| `VPS_USER` | Bắt buộc | Tên user SSH (ví dụ `root` hoặc `ubuntu`) |
| `VPS_SSH_KEY` | Dùng Key **hoặc** Pass | Toàn bộ nội dung file Private Key SSH (`-----BEGIN ...-----`) |
| `VPS_PASSWORD` | Dùng Pass **hoặc** Key | Mật khẩu SSH nếu không dùng Private Key |
| `VPS_PORT` | Tùy chọn | Cổng SSH (mặc định `22` nếu bỏ trống) |
| `GEMINI_API_KEY` | Tùy chọn (cần cho Phase 3) | API key Google Gemini (`gemini-2.5-flash`), được tự đồng bộ vào `.env` VPS mỗi lần deploy |
| `DOMAIN_NAME` | Tùy chọn (khi gắn tên miền HTTPS) | Tên miền đã trỏ bản ghi DNS `A` về `VPS_HOST` (ví dụ `bbticket.example.com`). Khi điền secret này, CD tự bật Caddy SSL (cổng `443`) cấp chứng chỉ Let's Encrypt miễn phí |
| `CORS_ALLOWED_ORIGINS` | Tùy chọn | Ví dụ `https://bbticket.example.com,http://<VPS_HOST>` (tự động bao gồm `https://$DOMAIN_NAME` nếu bỏ trống) |

### Bước 3: Kiểm tra sau khi deploy
- Khi push lên `main` và **BBTicket CI** xanh, job **`Deploy to VPS`** tự động chạy `docker compose up -d --build` tại `~/bbticket` trên máy ảo.
- Bạn cũng có thể bấm chạy tay bất kỳ lúc nào tại **Actions → BBTicket CD → Run workflow**.
- Truy cập kiểm tra:
  - Backend Swagger API: `http://<VPS_HOST>:8080/swagger-ui.html`
  - Frontend Web (sau khi làm `P1-03`): `http://<VPS_HOST>`

---

## 3. Triển khai Cloud HTTPS (Render / Railway + Vercel) & Test QR Camera thực tế
- **Backend & PostgreSQL (Render / Railway)**:
  - Render đọc trực tiếp [`render.yaml`](../render.yaml) (PostgreSQL 15 + Docker service, healthcheck `GET /api/health`).
  - Nạp dữ liệu chuẩn bằng `database/schema.sql` và `database/seed.sql` (bao gồm 8 sự kiện mẫu & 22 khảo sát).
  - Thiết lập `CORS_ALLOWED_ORIGINS` bao gồm domain Vercel HTTPS (hỗ trợ wildcard `https://*.vercel.app`).
- **Frontend SPA (Vercel)**:
  - Trỏ Root Directory về `frontend`, biến môi trường `VITE_API_BASE_URL=https://<backend-domain>/api` (`frontend/vercel.json` đã cấu hình SPA rewrite).
  - Sử dụng domain `https://...` của Vercel để mở `/organizer/checkin` trên camera điện thoại (trình duyệt di động yêu cầu HTTPS để cấp quyền camera cho `html5-qrcode`).
- Nếu muốn kích hoạt auto-deploy từ GitHub Actions, bổ sung thêm `RENDER_DEPLOY_HOOK_URL`, `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` vào Repository Secrets.
