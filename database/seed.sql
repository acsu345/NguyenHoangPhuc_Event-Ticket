-- =============================================================================
-- BBTicket - Complete Demo & Verification Seed Data (Phase 4)
-- Dialect: PostgreSQL 15+
-- Demo password for all seeded accounts: "123456" (BCrypt cost 10)
-- =============================================================================

-- 1. Tài khoản mẫu cho 3 vai trò (1 Admin, 2 Organizer, 8 Attendee = 11 tài khoản)
INSERT INTO users (id, full_name, email, password_hash, phone, role, status) VALUES
(1, 'Quản trị viên BBTicket', 'admin@bbticket.vn', '$2a$10$bdrS.WvDjD0JCyt.pJ70Ju3rUQn.1ZiCnw7SYWdf/PUWeOTt7AHgK', '0901000001', 'ADMIN', 'ACTIVE'),
(2, 'Nguyễn Hoàng Phúc (Organizer)', 'organizer@bbticket.vn', '$2a$10$bdrS.WvDjD0JCyt.pJ70Ju3rUQn.1ZiCnw7SYWdf/PUWeOTt7AHgK', '0901000002', 'ORGANIZER', 'ACTIVE'),
(3, 'Trần Minh Anh', 'attendee@bbticket.vn', '$2a$10$bdrS.WvDjD0JCyt.pJ70Ju3rUQn.1ZiCnw7SYWdf/PUWeOTt7AHgK', '0901000003', 'ATTENDEE', 'ACTIVE'),
(4, '1Zone Live Studio', 'studio@bbticket.vn', '$2a$10$bdrS.WvDjD0JCyt.pJ70Ju3rUQn.1ZiCnw7SYWdf/PUWeOTt7AHgK', '0901000004', 'ORGANIZER', 'ACTIVE'),
(5, 'Lê Quốc Bảo', 'bao.le@bbticket.vn', '$2a$10$bdrS.WvDjD0JCyt.pJ70Ju3rUQn.1ZiCnw7SYWdf/PUWeOTt7AHgK', '0901000005', 'ATTENDEE', 'ACTIVE'),
(6, 'Phạm Thảo Vy', 'vy.pham@bbticket.vn', '$2a$10$bdrS.WvDjD0JCyt.pJ70Ju3rUQn.1ZiCnw7SYWdf/PUWeOTt7AHgK', '0901000006', 'ATTENDEE', 'ACTIVE'),
(7, 'Nguyễn Đức Hải', 'hai.nguyen@bbticket.vn', '$2a$10$bdrS.WvDjD0JCyt.pJ70Ju3rUQn.1ZiCnw7SYWdf/PUWeOTt7AHgK', '0901000007', 'ATTENDEE', 'ACTIVE'),
(8, 'Võ Khánh Linh', 'linh.vo@bbticket.vn', '$2a$10$bdrS.WvDjD0JCyt.pJ70Ju3rUQn.1ZiCnw7SYWdf/PUWeOTt7AHgK', '0901000008', 'ATTENDEE', 'ACTIVE'),
(9, 'Hoàng Gia Huy', 'huy.hoang@bbticket.vn', '$2a$10$bdrS.WvDjD0JCyt.pJ70Ju3rUQn.1ZiCnw7SYWdf/PUWeOTt7AHgK', '0901000009', 'ATTENDEE', 'ACTIVE'),
(10, 'Đặng Ngọc Mai', 'mai.dang@bbticket.vn', '$2a$10$bdrS.WvDjD0JCyt.pJ70Ju3rUQn.1ZiCnw7SYWdf/PUWeOTt7AHgK', '0901000010', 'ATTENDEE', 'ACTIVE'),
(11, 'Bùi Tuấn Kiệt', 'kiet.bui@bbticket.vn', '$2a$10$bdrS.WvDjD0JCyt.pJ70Ju3rUQn.1ZiCnw7SYWdf/PUWeOTt7AHgK', '0901000011', 'ATTENDEE', 'ACTIVE');

-- 2. Danh mục sự kiện theo SRS (Âm nhạc, Workshop, Công nghệ, Thể thao, Nghệ thuật)
INSERT INTO categories (id, name, slug, description, icon, is_active) VALUES
(1, 'Âm nhạc', 'am-nhac', 'Liveshow, concert, đêm nhạc acoustic và lễ hội âm nhạc', 'music_note', TRUE),
(2, 'Workshop', 'workshop', 'Hội thảo kỹ năng, chia sẻ nghề nghiệp và thực hành chuyên sâu', 'lightbulb', TRUE),
(3, 'Công nghệ', 'cong-nghe', 'Hội nghị công nghệ, AI, Hackathon và Tech Meetup', 'memory', TRUE),
(4, 'Thể thao', 'the-thao', 'Giải chạy bộ, thể thao cộng đồng và eSports', 'emoji_events', TRUE),
(5, 'Nghệ thuật', 'nghe-thuat', 'Triển lãm, sân khấu kịch, nhiếp ảnh và nghệ thuật đương đại', 'palette', TRUE);

-- 3. 8 Sự kiện đa dạng 5 danh mục (6 APPROVED + 2 PENDING phục vụ Admin kiểm duyệt)
INSERT INTO events (id, organizer_id, category_id, title, slug, description, banner_url, location, address, start_time, end_time, status) VALUES
(1, 2, 3, 'Vietnam AI & Cloud Summit 2027', 'vietnam-ai-cloud-summit-2027',
 'Hội nghị chuyên sâu về AI tạo sinh (LLM), kiến trúc Cloud và ứng dụng thực tiễn cho kỹ sư phần mềm.',
 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
 'Hà Nội', 'Trung tâm Hội nghị Quốc gia, Nam Từ Liêm, Hà Nội',
 '2027-01-18 08:30:00', '2027-01-18 17:30:00', 'APPROVED'),

(2, 2, 1, 'Đêm nhạc Acoustic: Phố Mùa Đông', 'dem-nhac-acoustic-pho-mua-dong',
 'Không gian âm nhạc mộc mạc với ban nhạc indie và ca sĩ khách mời giữa lòng Hà Nội.',
 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80',
 'Hà Nội', 'Nhà hát Tuổi Trẻ, 11 Ngô Thì Nhậm, Hai Bà Trưng, Hà Nội',
 '2027-01-22 19:30:00', '2027-01-22 22:00:00', 'APPROVED'),

(3, 2, 2, 'Workshop: Thiết kế Hệ thống Backend chịu tải cao', 'workshop-thiet-ke-he-thong-backend',
 'Buổi thực hành trực tiếp về Transaction, Locking và tối ưu hóa cơ sở dữ liệu PostgreSQL.',
 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
 'TP. Hồ Chí Minh', 'CirCO Hoàng Diệu, Quận 4, TP. Hồ Chí Minh',
 '2027-01-25 09:00:00', '2027-01-25 12:00:00', 'APPROVED'),

(4, 4, 1, 'Saigon Indie Festival 2027', 'saigon-indie-festival-2027',
 'Lễ hội âm nhạc ngoài trời quy tụ 10 ban nhạc trẻ cùng hệ thống sân khấu ánh sáng hiện đại.',
 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80',
 'TP. Hồ Chí Minh', 'Công viên Sáng Tạo Thủ Thiêm, TP. Thủ Đức, TP.HCM',
 '2027-02-06 16:00:00', '2027-02-06 23:00:00', 'APPROVED'),

(5, 2, 4, 'Hanoi Night Run 2027 - Chạy vì Cộng đồng', 'hanoi-night-run-2027',
 'Giải chạy bộ đêm qua cung đường Hồ Tây với các cự ly 5km, 10km và 21km chuyên nghiệp.',
 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80',
 'Hà Nội', 'Quảng trường Đông Kinh Nghĩa Thục, Hoàn Kiếm, Hà Nội',
 '2027-02-14 19:00:00', '2027-02-14 23:30:00', 'APPROVED'),

(6, 4, 5, 'Triển lãm Nghệ thuật Ánh sáng: Sắc Màu Phương Đông', 'trien-lam-sac-mau-phuong-dong',
 'Không gian trưng bày nghệ thuật đa giác quan kết hợp trình chiếu 3D Mapping và sắp đặt tương tác.',
 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1200&q=80',
 'Đà Nẵng', 'Bảo tàng Mỹ thuật Đà Nẵng, 78 Lê Duẩn, Hải Châu, Đà Nẵng',
 '2027-02-20 09:00:00', '2027-02-20 21:00:00', 'APPROVED'),

(7, 4, 2, 'Workshop Gốm Thủ Công & Cà Phê Sáng', 'workshop-gom-thu-cong-ca-phe-sang',
 'Trải nghiệm tự tay tạo hình gốm truyền thống và thưởng thức cà phê đặc sản cuối tuần.',
 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80',
 'TP. Hồ Chí Minh', 'Atelier Thảo Điền, Quận 2, TP. Hồ Chí Minh',
 '2027-02-28 08:30:00', '2027-02-28 11:30:00', 'PENDING'),

(8, 2, 3, 'DevSecOps & Kubernetes Production Day 2027', 'devsecops-kubernetes-day-2027',
 'Chia sẻ kinh nghiệm triển khai CI/CD, bảo mật container và vận hành hệ thống microservices.',
 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
 'Đà Nẵng', 'Trung tâm Công nghệ Phần mềm Đà Nẵng, Hải Châu, Đà Nẵng',
 '2027-03-05 08:30:00', '2027-03-05 17:00:00', 'PENDING');

-- 4. Hạng vé động cho cả 8 sự kiện (Early Bird, Standard, VIP, Miễn phí)
INSERT INTO ticket_types (id, event_id, name, description, price, total_quantity, remaining_quantity, max_per_order) VALUES
(1, 1, 'Early Bird', 'Vé ưu đãi đặt sớm, bao gồm tài liệu hội nghị', 199000.00, 100, 96, 4),
(2, 1, 'Standard', 'Vé tiêu chuẩn tham dự toàn bộ các phiên hội thảo', 350000.00, 200, 198, 5),
(3, 1, 'VIP', 'Hàng ghế đầu, ăn trưa networking cùng diễn giả', 750000.00, 50, 49, 2),
(4, 2, 'Standard', 'Vé khu vực khán đài tiêu chuẩn', 250000.00, 150, 148, 4),
(5, 2, 'VIP', 'Vé hàng ghế trung tâm tặng kèm đồ uống', 500000.00, 40, 39, 2),
(6, 3, 'Miễn phí', 'Vé miễn phí dành cho sinh viên đăng ký trước', 0.00, 80, 78, 1),
(7, 3, 'Standard', 'Vé tham dự kèm bộ slide và tài liệu lab', 150000.00, 120, 120, 4),
(8, 4, 'Early Bird', 'Vé đứng khu vực Fanzone đặt sớm', 320000.00, 300, 297, 6),
(9, 4, 'VIP Lounge', 'Khu vực riêng view đẹp kèm đồ uống chào mừng', 890000.00, 80, 80, 4),
(10, 5, 'Cự ly 5KM', 'Bộ Race-kit 5km kèm áo giải và huy chương hoàn thành', 290000.00, 500, 499, 5),
(11, 5, 'Cự ly 21KM', 'Bộ Race-kit Half Marathon và chip tính giờ', 590000.00, 300, 300, 3),
(12, 6, 'Standard', 'Vé tham quan toàn bộ 5 phòng triển lãm', 180000.00, 250, 250, 5),
(13, 6, 'VIP Tour', 'Tham quan có hướng dẫn viên riêng và quà lưu niệm', 420000.00, 60, 60, 2),
(14, 7, 'Standard', 'Bao gồm đất sét, nung gốm và 1 phần đồ uống', 390000.00, 40, 40, 4),
(15, 8, 'Miễn phí', 'Vé cộng đồng kỹ sư công nghệ', 0.00, 150, 150, 2),
(16, 8, 'VIP', 'Vé workshop thực hành chuyên sâu & ăn trưa', 490000.00, 50, 50, 2);

-- 5. Đơn hàng mẫu đã thanh toán
INSERT INTO orders (id, user_id, event_id, order_code, buyer_name, buyer_email, buyer_phone, total_amount, payment_method, status, paid_at) VALUES
(1, 3, 1, 'ORD-20261214-0001', 'Trần Minh Anh', 'attendee@bbticket.vn', '0901000003', 398000.00, 'MOCK_QR_TRANSFER', 'PAID', '2026-12-14 09:00:00'),
(2, 5, 1, 'ORD-20261221-0002', 'Lê Quốc Bảo', 'bao.le@bbticket.vn', '0901000005', 1100000.00, 'MOCK_QR_TRANSFER', 'PAID', '2026-12-21 14:20:00'),
(3, 6, 2, 'ORD-20261223-0003', 'Phạm Thảo Vy', 'vy.pham@bbticket.vn', '0901000006', 750000.00, 'MOCK_QR_TRANSFER', 'PAID', '2026-12-23 11:05:00'),
(4, 3, 3, 'ORD-20261224-0004', 'Trần Minh Anh', 'attendee@bbticket.vn', '0901000003', 0.00, 'MOCK_QR_TRANSFER', 'PAID', '2026-12-24 10:15:00'),
(5, 7, 4, 'ORD-20261225-0005', 'Nguyễn Đức Hải', 'hai.nguyen@bbticket.vn', '0901000007', 960000.00, 'MOCK_QR_TRANSFER', 'PAID', '2026-12-25 16:40:00'),
(6, 8, 5, 'ORD-20261228-0006', 'Võ Khánh Linh', 'linh.vo@bbticket.vn', '0901000008', 290000.00, 'MOCK_QR_TRANSFER', 'PAID', '2026-12-28 09:50:00');

-- 6. Vé điện tử QR mẫu (kết hợp VALID và CHECKED_IN)
INSERT INTO tickets (id, order_id, ticket_type_id, event_id, attendee_id, ticket_code, qr_token, status, checked_in_at) VALUES
(1, 1, 1, 1, 3, 'BBT-2027-0001', 'qr-bbt-7f8a9c10-0001-4b2e-9a11-000000000001', 'CHECKED_IN', '2026-12-29 08:22:31'),
(2, 1, 1, 1, 3, 'BBT-2027-0002', 'qr-bbt-7f8a9c10-0002-4b2e-9a11-000000000002', 'VALID', NULL),
(3, 2, 2, 1, 5, 'BBT-2027-0003', 'qr-bbt-7f8a9c10-0003-4b2e-9a11-000000000003', 'CHECKED_IN', '2026-12-29 08:30:10'),
(4, 2, 3, 1, 5, 'BBT-2027-0004', 'qr-bbt-7f8a9c10-0004-4b2e-9a11-000000000004', 'VALID', NULL),
(5, 3, 4, 2, 6, 'BBT-2027-0005', 'qr-bbt-7f8a9c10-0005-4b2e-9a11-000000000005', 'CHECKED_IN', '2026-12-29 19:15:00'),
(6, 3, 5, 2, 6, 'BBT-2027-0006', 'qr-bbt-7f8a9c10-0006-4b2e-9a11-000000000006', 'VALID', NULL),
(7, 4, 6, 3, 3, 'BBT-2027-0007', 'qr-bbt-7f8a9c10-0007-4b2e-9a11-000000000007', 'VALID', NULL),
(8, 5, 8, 4, 7, 'BBT-2027-0008', 'qr-bbt-7f8a9c10-0008-4b2e-9a11-000000000008', 'VALID', NULL),
(9, 5, 8, 4, 7, 'BBT-2027-0009', 'qr-bbt-7f8a9c10-0009-4b2e-9a11-000000000009', 'VALID', NULL),
(10, 6, 10, 5, 8, 'BBT-2027-0010', 'qr-bbt-7f8a9c10-0010-4b2e-9a11-000000000010', 'VALID', NULL);

-- 7. Nhật ký check-in tại cổng mẫu (bao gồm SUCCESS và DUPLICATE)
INSERT INTO checkin_logs (id, ticket_id, event_id, staff_id, input_code, scan_method, result, note, scanned_at) VALUES
(1, 1, 1, 2, 'qr-bbt-7f8a9c10-0001-4b2e-9a11-000000000001', 'CAMERA', 'SUCCESS', 'Check-in hợp lệ qua camera cổng A', '2026-12-29 08:22:31'),
(2, 1, 1, 2, 'BBT-2027-0001', 'MANUAL', 'DUPLICATE', 'Cảnh báo: Mã vé đã được check-in trước đó', '2026-12-29 08:24:12'),
(3, 3, 1, 2, 'qr-bbt-7f8a9c10-0003-4b2e-9a11-000000000003', 'CAMERA', 'SUCCESS', 'Check-in hợp lệ qua camera cổng A', '2026-12-29 08:30:10'),
(4, 5, 2, 2, 'qr-bbt-7f8a9c10-0005-4b2e-9a11-000000000005', 'CAMERA', 'SUCCESS', 'Check-in hợp lệ tại Nhà hát Tuổi Trẻ', '2026-12-29 19:15:00');

-- 8. 22 Phản hồi khảo sát sau sự kiện (Phục vụ Trợ lý AI 2 tổng hợp báo cáo phong phú)
INSERT INTO survey_feedbacks (id, event_id, user_id, rating, comment) VALUES
(1, 1, 3, 5, 'Check-in QR siêu nhanh dưới 2 giây, phần chia sẻ về chống overselling và Gemini AI rất thực tế.'),
(2, 1, 5, 5, 'Diễn giả có kinh nghiệm thực chiến, nội dung kiến trúc Cloud rất dễ áp dụng vào dự án.'),
(3, 1, 6, 4, 'Sảnh hội nghị rộng rãi, wifi ổn định, nhưng khu vực gửi xe hơi đông vào lúc 8h30 sáng.'),
(4, 1, 7, 5, 'Trải nghiệm đặt vé và xuất E-Ticket trên điện thoại rất mượt, không cần in vé giấy.'),
(5, 1, 8, 4, 'Tài liệu hội thảo đầy đủ, thời gian hỏi đáp cuối phiên hơi ngắn nên chưa hỏi hết câu hỏi.'),
(6, 1, 9, 5, 'Âm thanh ánh sáng hội trường rõ nét, ban tổ chức hỗ trợ check-in nhiệt tình.'),
(7, 1, 10, 3, 'Biển chỉ dẫn làn vé VIP và Standard ở sảnh chính cần làm nổi bật hơn nữa.'),
(8, 1, 11, 5, 'Rất hài lòng với khu vực tea-break và phần demo hệ thống thời gian thực.'),
(9, 2, 3, 5, 'Không gian đêm nhạc acoustic ấm cúng, âm thanh mộc rất chạm cảm xúc.'),
(10, 2, 5, 4, 'Ca sĩ giao lưu gần gũi, mong có thêm 2 tiết mục encore ở cuối chương trình.'),
(11, 2, 6, 5, 'Quét mã QR ở cửa nhà hát rất nhanh, không phải xếp hàng chờ đợi lâu.'),
(12, 2, 7, 4, 'Đồ uống đi kèm vé VIP ngon, ánh sáng sân khấu vừa mắt và chuyên nghiệp.'),
(13, 2, 8, 3, 'Bãi đỗ xe máy quanh Nhà hát Tuổi Trẻ hơi chật lúc gần giờ biểu diễn.'),
(14, 2, 9, 5, 'Giá vé hợp lý so với chất lượng ban nhạc và âm thanh phòng hát.'),
(15, 3, 3, 5, 'Phần lab thực hành Transaction và Atomic Update rất sát với bài toán thực tế.'),
(16, 3, 5, 5, 'Giảng viên giải thích cặn kẽ từng lỗi concurrency, có sẵn repo mẫu để chạy thử.'),
(17, 3, 6, 4, 'Không gian CirCO thoáng mát, nên kéo dài thêm 30 phút thực hành cuối buổi.'),
(18, 3, 10, 4, 'Tài liệu chuẩn bị kỹ, rất hữu ích cho sinh viên năm cuối làm đồ án.'),
(19, 4, 7, 5, 'Sân khấu ngoài trời cực cháy, dàn line-up indie trình diễn quá tuyệt vời.'),
(20, 4, 8, 4, 'Cần bố trí thêm quầy nước uống và khu vực nghỉ chân gần cổng B.'),
(21, 5, 9, 5, 'Cung đường chạy đêm Hồ Tây mát mẻ, tình nguyện viên tiếp nước rất chu đáo.'),
(22, 6, 11, 5, 'Hiệu ứng 3D Mapping mãn nhãn, check-in vé QR một chạm rất tiện lợi.');

-- Đồng bộ lại sequence sau khi chèn ID thủ công
SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
SELECT setval(pg_get_serial_sequence('categories', 'id'), (SELECT MAX(id) FROM categories));
SELECT setval(pg_get_serial_sequence('events', 'id'), (SELECT MAX(id) FROM events));
SELECT setval(pg_get_serial_sequence('ticket_types', 'id'), (SELECT MAX(id) FROM ticket_types));
SELECT setval(pg_get_serial_sequence('orders', 'id'), (SELECT MAX(id) FROM orders));
SELECT setval(pg_get_serial_sequence('tickets', 'id'), (SELECT MAX(id) FROM tickets));
SELECT setval(pg_get_serial_sequence('checkin_logs', 'id'), (SELECT MAX(id) FROM checkin_logs));
SELECT setval(pg_get_serial_sequence('survey_feedbacks', 'id'), (SELECT MAX(id) FROM survey_feedbacks));
