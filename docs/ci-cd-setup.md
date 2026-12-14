# Hướng dẫn kết nối CI/CD (GitHub Actions -> Render & Vercel)

Repository: `https://github.com/acsu345/NguyenHoangPhuc_Event-Ticket`

---

## 1. Luồng CI (`.github/workflows/ci.yml`)

Tự động chạy mỗi khi `push` hoặc mở `pull_request` vào nhánh `main` (hoặc `develop`):
- **Backend CI**: Thiết lập Java 17, chạy `mvn -B test` và đóng gói JAR.
- **Database CI**: Khởi chạy PostgreSQL 15 container và chạy kiểm tra `database/schema.sql` + `database/seed.sql`.
- **Frontend CI**: Kiểm tra TypeScript & build Vite (`npm run build`) ngay khi `frontend/src/main.tsx` được triển khai (từ task `P1-03`).

---

## 2. Luồng CD (`.github/workflows/cd.yml`)

Tự động kích hoạt sau khi **BBTicket CI** chạy thành công trên nhánh `main` (hoặc chạy thủ công qua nút **Run workflow** trên GitHub).

### A. Kết nối Deploy Backend lên Render (dùng Blueprint `render.yaml`)
1. Đăng nhập [Render](https://render.com) → chọn **New +** → **Blueprint** → kết nối repo `acsu345/NguyenHoangPhuc_Event-Ticket`.
2. Render tự đọc file `render.yaml` ở thư mục gốc để tạo PostgreSQL `bbticket-db` và Web Service `bbticket-backend`.
3. Trong Render Dashboard của `bbticket-backend`:
   - Nhập biến môi trường `GEMINI_API_KEY` và `CORS_ALLOWED_ORIGINS` (domain Vercel của bạn).
   - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD` được Render tự động nối từ `bbticket-db` sang cấu hình JDBC trong `application-prod.yml`.
4. Lấy **Deploy Hook URL** trong *Settings → Deploy Hook* của service Render, rồi thêm vào GitHub Repo:
   - Vào **GitHub Repo → Settings → Secrets and variables → Actions → New repository secret**
   - Name: `RENDER_DEPLOY_HOOK_URL`

### B. Kết nối Deploy Frontend lên Vercel
1. Kết nối repo GitHub trên [Vercel](https://vercel.com) với **Root Directory** là `frontend` (Framework: `Vite`), thêm biến môi trường `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com/api`.
2. Nếu muốn GitHub Actions chủ động deploy sau khi CI pass, thêm 3 secrets vào GitHub Actions:
   - `VERCEL_TOKEN`: tạo tại Vercel Account Settings → Tokens
   - `VERCEL_ORG_ID`: lấy trong `.vercel/project.json` sau khi chạy `vercel link`
   - `VERCEL_PROJECT_ID`: lấy trong `.vercel/project.json`

> Khi chưa thêm các secret trên, workflow CD vẫn kết thúc xanh (bỏ qua bước deploy an toàn) để không làm lỗi pipeline trong Phase 1–3.
