-- =============================================================================
-- BBTicket - Initial Seed Data (Phase 1 Baseline)
-- Passwords below are placeholders for BCrypt hashes (replace with real hashes in dev)
-- =============================================================================

-- 1. Tài khoản mẫu cho 3 vai trò (Admin, Organizer, Attendee)
INSERT INTO users (id, full_name, email, password_hash, phone, role, status) VALUES
(1, 'Quản trị viên BBTicket', 'admin@bbticket.vn', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E0k5m2wP0aQ9dO8Q9c4lC5r7J2eG', '0901000001', 'ADMIN', 'ACTIVE'),
(2, 'Nguyễn Hoàng Phúc (Organizer)', 'organizer@bbticket.vn', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E0k5m2wP0aQ9dO8Q9c4lC5r7J2eG', '0901000002', 'ORGANIZER', 'ACTIVE'),
(3, 'Trần Minh Anh (Attendee)', 'attendee@bbticket.vn', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E0k5m2wP0aQ9dO8Q9c4lC5r7J2eG', '0901000003', 'ATTENDEE', 'ACTIVE');

-- 2. Danh mục sự kiện theo SRS (Âm nhạc, Workshop, Công nghệ, Thể thao, Nghệ thuật)
INSERT INTO categories (id, name, slug, description, icon, is_active) VALUES
(1, 'Âm nhạc', 'am-nhac', 'Liveshow, concert, đêm nhạc acoustic và lễ hội âm nhạc', 'music', TRUE),
(2, 'Workshop', 'workshop', 'Hội thảo kỹ năng, chia sẻ nghề nghiệp và thực hành chuyên sâu', 'lightbulb', TRUE),
(3, 'Công nghệ', 'cong-nghe', 'Hội nghị công nghệ, AI, Hackathon và Tech Meetup', 'cpu', TRUE),
(4, 'Thể thao', 'the-thao', 'Giải chạy bộ, thể thao cộng đồng và eSports', 'trophy', TRUE),
(5, 'Nghệ thuật', 'nghe-thuat', 'Triển lãm, sân khấu kịch, nhiếp ảnh và nghệ thuật đương đại', 'palette', TRUE);

-- 3. Sự kiện mẫu ban đầu
INSERT INTO events (id, organizer_id, category_id, title, slug, description, location, address, start_time, end_time, status) VALUES
(1, 2, 3, 'Vietnam AI & Cloud Summit 2027', 'vietnam-ai-cloud-summit-2027',
 'Hội nghị chuyên sâu về AI tạo sinh (LLM), kiến trúc Cloud và ứng dụng thực tiễn cho kỹ sư phần mềm.',
 'Hà Nội', 'Trung tâm Hội nghị Quốc gia, Nam Từ Liêm, Hà Nội',
 '2027-01-18 08:30:00', '2027-01-18 17:30:00', 'APPROVED'),
(2, 2, 1, 'Đêm nhạc Acoustic: Phố Mùa Đông', 'dem-nhac-acoustic-pho-mua-dong',
 'Không gian âm nhạc mộc mạc với ban nhạc indie và ca sĩ khách mời giữa lòng Hà Nội.',
 'Hà Nội', 'Nhà hát Tuổi Trẻ, 11 Ngô Thì Nhậm, Hai Bà Trưng, Hà Nội',
 '2027-01-22 19:30:00', '2027-01-22 22:00:00', 'APPROVED'),
(3, 2, 2, 'Workshop: Thiết kế Hệ thống Backend chịu tải cao', 'workshop-thiet-ke-he-thong-backend',
 'Buổi thực hành trực tiếp về Transaction, Locking và tối ưu hóa cơ sở dữ liệu.',
 'TP. Hồ Chí Minh', 'CirCO Hoàng Diệu, Quận 4, TP. Hồ Chí Minh',
 '2027-01-25 09:00:00', '2027-01-25 12:00:00', 'PENDING');

-- 4. Hạng vé mẫu (Early Bird, Standard, VIP, Miễn phí)
INSERT INTO ticket_types (id, event_id, name, description, price, total_quantity, remaining_quantity, max_per_order) VALUES
(1, 1, 'Early Bird', 'Vé ưu đãi đặt sớm, bao gồm tài liệu hội nghị', 199000.00, 100, 98, 4),
(2, 1, 'Standard', 'Vé tiêu chuẩn tham dự toàn bộ các phiên hội thảo', 350000.00, 200, 200, 5),
(3, 1, 'VIP', 'Hàng ghế đầu, ăn trưa networking cùng diễn giả', 750000.00, 50, 50, 2),
(4, 2, 'Standard', 'Vé khu vực khán đài tiêu chuẩn', 250000.00, 150, 150, 4),
(5, 2, 'VIP', 'Vé hàng ghế trung tâm tặng kèm đồ uống', 500000.00, 40, 40, 2),
(6, 3, 'Miễn phí', 'Vé miễn phí dành cho sinh viên đăng ký trước', 0.00, 80, 80, 1);

-- 5. Đơn hàng mẫu
INSERT INTO orders (id, user_id, event_id, order_code, buyer_name, buyer_email, buyer_phone, total_amount, payment_method, status, paid_at) VALUES
(1, 3, 1, 'ORD-20261214-0001', 'Trần Minh Anh', 'attendee@bbticket.vn', '0901000003', 398000.00, 'MOCK_QR_TRANSFER', 'PAID', '2026-12-14 09:00:00');

-- 6. Vé điện tử QR mẫu
INSERT INTO tickets (id, order_id, ticket_type_id, event_id, attendee_id, ticket_code, qr_token, status) VALUES
(1, 1, 1, 1, 3, 'BBT-2027-0001', 'qr-bbt-7f8a9c10-0001-4b2e-9a11-000000000001', 'VALID'),
(2, 1, 1, 1, 3, 'BBT-2027-0002', 'qr-bbt-7f8a9c10-0002-4b2e-9a11-000000000002', 'VALID');

-- 7. Nhật ký check-in mẫu (rỗng hoặc giữ mẫu tham khảo sau khi event diễn ra)
-- 8. Phản hồi khảo sát mẫu ban đầu
INSERT INTO survey_feedbacks (id, event_id, user_id, rating, comment) VALUES
(1, 1, 3, 5, 'Nội dung hội thảo thực tế, phần chia sẻ về chống overselling và tích hợp Gemini API rất hữu ích.');

-- Đồng bộ lại sequence sau khi chèn ID thủ công
SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
SELECT setval(pg_get_serial_sequence('categories', 'id'), (SELECT MAX(id) FROM categories));
SELECT setval(pg_get_serial_sequence('events', 'id'), (SELECT MAX(id) FROM events));
SELECT setval(pg_get_serial_sequence('ticket_types', 'id'), (SELECT MAX(id) FROM ticket_types));
SELECT setval(pg_get_serial_sequence('orders', 'id'), (SELECT MAX(id) FROM orders));
SELECT setval(pg_get_serial_sequence('tickets', 'id'), (SELECT MAX(id) FROM tickets));
SELECT setval(pg_get_serial_sequence('survey_feedbacks', 'id'), (SELECT MAX(id) FROM survey_feedbacks));
