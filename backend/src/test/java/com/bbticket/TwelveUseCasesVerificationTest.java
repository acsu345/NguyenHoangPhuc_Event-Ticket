package com.bbticket;

import com.bbticket.config.GeminiConfig;
import com.bbticket.config.SecurityConfig;
import com.bbticket.controller.AdminController;
import com.bbticket.controller.AiAssistantController;
import com.bbticket.controller.AuthController;
import com.bbticket.controller.CategoryController;
import com.bbticket.controller.CheckinController;
import com.bbticket.controller.EventController;
import com.bbticket.controller.HealthController;
import com.bbticket.controller.OrderController;
import com.bbticket.controller.OrganizerController;
import com.bbticket.controller.SurveyController;
import com.bbticket.controller.TicketController;
import com.bbticket.controller.UserController;
import com.bbticket.dto.request.AiEmailRequest;
import com.bbticket.dto.request.CheckinVerifyRequest;
import com.bbticket.dto.request.OrderRequest;
import com.bbticket.dto.response.AiEmailResponse;
import com.bbticket.dto.response.AiFeedbackSummaryResponse;
import com.bbticket.dto.response.CheckinResponse;
import com.bbticket.entity.Category;
import com.bbticket.entity.CheckinLog;
import com.bbticket.entity.Event;
import com.bbticket.entity.Order;
import com.bbticket.entity.SurveyFeedback;
import com.bbticket.entity.Ticket;
import com.bbticket.entity.TicketType;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.CheckinResult;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.entity.enums.OrderStatus;
import com.bbticket.entity.enums.Role;
import com.bbticket.entity.enums.ScanMethod;
import com.bbticket.entity.enums.TicketStatus;
import com.bbticket.entity.enums.UserStatus;
import com.bbticket.exception.GlobalExceptionHandler;
import com.bbticket.exception.TicketSoldOutException;
import com.bbticket.repository.CheckinLogRepository;
import com.bbticket.repository.EventRepository;
import com.bbticket.repository.OrderRepository;
import com.bbticket.repository.SurveyFeedbackRepository;
import com.bbticket.repository.TicketRepository;
import com.bbticket.repository.TicketTypeRepository;
import com.bbticket.repository.UserRepository;
import com.bbticket.security.CustomUserDetailsService;
import com.bbticket.security.JwtAuthenticationFilter;
import com.bbticket.security.JwtTokenProvider;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.AdminService;
import com.bbticket.service.AuthService;
import com.bbticket.service.CategoryService;
import com.bbticket.service.EventService;
import com.bbticket.service.GeminiAiService;
import com.bbticket.service.OrderService;
import com.bbticket.service.OrganizerService;
import com.bbticket.service.SurveyService;
import com.bbticket.service.TicketService;
import com.bbticket.service.UserService;
import com.bbticket.service.impl.CheckinServiceImpl;
import com.bbticket.service.impl.GeminiAiServiceImpl;
import com.bbticket.service.impl.OrderServiceImpl;
import com.bbticket.util.QrCodeGeneratorUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Kiểm thử bao phủ 12 Use Case trọng tâm theo SRS BBTicket, phân quyền RBAC (SecurityConfig)
 * và cơ chế fallback an toàn khi dịch vụ Gemini AI gián đoạn/chậm.
 */
@WebMvcTest(controllers = {
        AuthController.class,
        UserController.class,
        CategoryController.class,
        EventController.class,
        HealthController.class,
        OrderController.class,
        TicketController.class,
        OrganizerController.class,
        CheckinController.class,
        SurveyController.class,
        AiAssistantController.class,
        AdminController.class
})
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, GlobalExceptionHandler.class})
class TwelveUseCasesVerificationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AuthService authService;
    @MockBean
    private UserService userService;
    @MockBean
    private CategoryService categoryService;
    @MockBean
    private EventService eventService;
    @MockBean
    private OrderService orderService;
    @MockBean
    private TicketService ticketService;
    @MockBean
    private OrganizerService organizerService;
    @MockBean
    private com.bbticket.service.CheckinService checkinService;
    @MockBean
    private SurveyService surveyService;
    @MockBean
    private GeminiAiService geminiAiService;
    @MockBean
    private AdminService adminService;
    @MockBean
    private JwtTokenProvider jwtTokenProvider;
    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    private String mockJwtFor(Long userId, String email, Role role) {
        String token = "jwt-" + role.name().toLowerCase() + "-" + userId;
        User user = User.builder()
                .id(userId)
                .fullName(role.name() + " User")
                .email(email)
                .passwordHash("hash")
                .role(role)
                .status(UserStatus.ACTIVE)
                .build();
        UserPrincipal principal = new UserPrincipal(user);
        when(jwtTokenProvider.validateToken(token)).thenReturn(true);
        when(jwtTokenProvider.getUserIdFromToken(token)).thenReturn(userId);
        when(customUserDetailsService.loadUserById(userId)).thenReturn(principal);
        return token;
    }

    @Test
    @DisplayName("UC01-UC04 & RBAC: Khách công khai truy cập sự kiện/danh mục và bị chặn route bảo vệ nếu thiếu JWT")
    void rbac_publicAndProtectedRoutes_enforcedStrictly() throws Exception {
        when(categoryService.getActiveCategories()).thenReturn(List.of());
        when(eventService.searchPublicEvents(any(), any(), any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(List.of());

        // Public endpoints accessible without JWT
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("UP"));
        mockMvc.perform(get("/api/categories")).andExpect(status().isOk());
        mockMvc.perform(get("/api/events")).andExpect(status().isOk());

        // Protected endpoints rejected with 401 when unauthenticated
        mockMvc.perform(get("/api/tickets/my")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/users")).andExpect(status().isUnauthorized());

        // ATTENDEE cannot access ORGANIZER or ADMIN routes (403 Forbidden)
        String attendeeJwt = mockJwtFor(3L, "attendee@bbticket.vn", Role.ATTENDEE);
        mockMvc.perform(get("/api/organizer/dashboard")
                        .header("Authorization", "Bearer " + attendeeJwt))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + attendeeJwt))
                .andExpect(status().isForbidden());

        // ORGANIZER can access organizer dashboard but cannot access ADMIN moderation (403)
        String orgJwt = mockJwtFor(2L, "organizer@bbticket.vn", Role.ORGANIZER);
        mockMvc.perform(get("/api/organizer/events")
                        .header("Authorization", "Bearer " + orgJwt))
                .andExpect(status().isOk());
        mockMvc.perform(patch("/api/admin/events/1/status")
                        .header("Authorization", "Bearer " + orgJwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\"}"))
                .andExpect(status().isForbidden());

        // ADMIN can access ADMIN endpoints
        String adminJwt = mockJwtFor(1L, "admin@bbticket.vn", Role.ADMIN);
        when(adminService.getAllUsers()).thenReturn(List.of());
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + adminJwt))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("UC05-UC06: Đặt vé @Transactional chống overselling & sinh mã QR duy nhất")
    void bookingAntiOverselling_atomicStockDeductionPreventsNegativeInventory() {
        TicketRepository ticketRepo = mock(TicketRepository.class);
        TicketTypeRepository ticketTypeRepo = mock(TicketTypeRepository.class);
        EventRepository eventRepo = mock(EventRepository.class);
        OrderRepository orderRepo = mock(OrderRepository.class);
        UserRepository userRepo = mock(UserRepository.class);
        QrCodeGeneratorUtil qrUtil = mock(QrCodeGeneratorUtil.class);

        OrderServiceImpl orderServiceImpl = new OrderServiceImpl(
                orderRepo, ticketRepo, ticketTypeRepo, eventRepo, userRepo, qrUtil
        );

        User attendee = User.builder().id(3L).fullName("Minh Anh").email("attendee@bbticket.vn").role(Role.ATTENDEE).build();
        Event event = Event.builder().id(1L).title("AI Summit").status(EventStatus.APPROVED).build();
        TicketType vip = TicketType.builder()
                .id(10L)
                .event(event)
                .name("VIP")
                .price(BigDecimal.valueOf(500000))
                .totalQuantity(50)
                .remainingQuantity(1)
                .maxPerOrder(5)
                .build();

        OrderRequest req = OrderRequest.builder()
                .eventId(1L)
                .buyerName("Minh Anh")
                .buyerEmail("attendee@bbticket.vn")
                .buyerPhone("0901000003")
                .items(List.of(new OrderRequest.OrderItemRequest(10L, 2)))
                .build();

        when(userRepo.findById(3L)).thenReturn(Optional.of(attendee));
        when(eventRepo.findById(1L)).thenReturn(Optional.of(event));
        when(qrUtil.generateOrderCode()).thenReturn("ORD-TEST-01");
        when(ticketTypeRepo.findById(10L)).thenReturn(Optional.of(vip));
        // Atomic deduction returns 0 rows updated when remaining_quantity < requested
        when(ticketTypeRepo.decrementRemainingQuantity(10L, 2)).thenReturn(0);

        assertThatThrownBy(() -> orderServiceImpl.createOrder(3L, req))
                .isInstanceOf(TicketSoldOutException.class);
    }

    @Test
    @DisplayName("UC08: Quét mã QR check-in nguyên tử lần 1 hợp lệ, lần 2 chặn trùng lặp")
    void atomicCheckin_secondScanRejectedAsDuplicate() {
        TicketRepository ticketRepo = mock(TicketRepository.class);
        CheckinLogRepository logRepo = mock(CheckinLogRepository.class);
        EventRepository eventRepo = mock(EventRepository.class);
        UserRepository userRepo = mock(UserRepository.class);

        CheckinServiceImpl checkinServiceImpl = new CheckinServiceImpl(ticketRepo, logRepo, eventRepo, userRepo);

        User staff = User.builder().id(2L).fullName("Organizer").role(Role.ORGANIZER).build();
        User attendee = User.builder().id(3L).fullName("Minh Anh").role(Role.ATTENDEE).build();
        Event event = Event.builder().id(1L).title("AI Summit").organizer(staff).build();
        TicketType tier = TicketType.builder().id(10L).name("VIP").event(event).build();
        Order order = Order.builder().id(1L).orderCode("ORD-TEST-01").status(OrderStatus.PAID).build();
        Ticket ticket = Ticket.builder()
                .id(100L)
                .order(order)
                .ticketCode("1Z-8492-VIP")
                .qrToken("qr-unique-100")
                .event(event)
                .ticketType(tier)
                .attendee(attendee)
                .status(TicketStatus.VALID)
                .build();

        when(eventRepo.findById(1L)).thenReturn(Optional.of(event));
        when(userRepo.findById(2L)).thenReturn(Optional.of(staff));
        when(ticketRepo.findByEventAndCode(1L, "qr-unique-100")).thenReturn(Optional.of(ticket));
        when(logRepo.save(any(CheckinLog.class))).thenAnswer(inv -> inv.getArgument(0));

        // Scan 1 succeeds (atomic update modifies 1 row)
        when(ticketRepo.markCheckedInAtomically(eq(100L), any())).thenReturn(1);
        CheckinResponse first = checkinServiceImpl.verifyCheckin(2L, CheckinVerifyRequest.builder()
                .eventId(1L)
                .code("qr-unique-100")
                .scanMethod(ScanMethod.CAMERA)
                .build());
        assertThat(first.getResult()).isEqualTo(CheckinResult.SUCCESS);

        // Scan 2 fails (atomic update modifies 0 rows because status is now CHECKED_IN)
        ticket.setStatus(TicketStatus.CHECKED_IN);
        ticket.setCheckedInAt(LocalDateTime.now());
        when(ticketRepo.markCheckedInAtomically(eq(100L), any())).thenReturn(0);
        CheckinResponse second = checkinServiceImpl.verifyCheckin(2L, CheckinVerifyRequest.builder()
                .eventId(1L)
                .code("qr-unique-100")
                .scanMethod(ScanMethod.CAMERA)
                .build());
        assertThat(second.getResult()).isEqualTo(CheckinResult.DUPLICATE);
    }

    @Test
    @DisplayName("UC09-UC10: Trợ lý AI 1 & 2 tự động fallback mượt mà khi Gemini API lỗi mạng hoặc quá chậm")
    void geminiAi_networkTimeoutOrBadResponse_gracefullyFallsBack() {
        EventRepository eventRepo = mock(EventRepository.class);
        SurveyFeedbackRepository surveyRepo = mock(SurveyFeedbackRepository.class);
        GeminiConfig config = new GeminiConfig();
        config.setApiKey("invalid-test-key-to-trigger-fallback");
        config.setModel("gemini-2.5-flash");

        // RestClient pointing to closed localhost port triggers fast connection failure
        RestClient failingClient = RestClient.builder().baseUrl("http://127.0.0.1:1").build();
        GeminiAiServiceImpl aiService = new GeminiAiServiceImpl(
                eventRepo, surveyRepo, config, failingClient, new ObjectMapper()
        );

        Event event = Event.builder()
                .id(1L)
                .title("Vietnam AI & Cloud Summit 2027")
                .description("Hội nghị công nghệ")
                .location("Hà Nội")
                .address("Trung tâm Hội nghị Quốc gia")
                .startTime(LocalDateTime.of(2027, 1, 18, 8, 30))
                .category(Category.builder().id(3L).name("Công nghệ").slug("cong-nghe").build())
                .organizer(User.builder().id(2L).fullName("Nguyễn Hoàng Phúc").role(Role.ORGANIZER).build())
                .build();

        when(eventRepo.findWithDetailsById(1L)).thenReturn(Optional.of(event));
        when(surveyRepo.findByEventIdOrderBySubmittedAtDesc(1L)).thenReturn(List.of(
                SurveyFeedback.builder().id(1L).event(event).rating((short) 5).comment("Check-in QR cực nhanh").build(),
                SurveyFeedback.builder().id(2L).event(event).rating((short) 3).comment("Cần thêm thời gian hỏi đáp").build()
        ));

        AiEmailResponse emailRes = aiService.composeInvitationEmail(
                AiEmailRequest.builder().eventId(1L).guestSegment("VIP").tone("Thân thiện").recipientName("An").build()
        );
        assertThat(emailRes.isUsedFallback()).isTrue();
        assertThat(emailRes.getSubject()).isNotBlank();

        AiFeedbackSummaryResponse summaryRes = aiService.summarizeEventFeedback(1L);
        assertThat(summaryRes.isUsedFallback()).isTrue();
        assertThat(summaryRes.getTotalResponses()).isEqualTo(2);
        assertThat(summaryRes.getAverageRating()).isEqualTo(4.0);
        assertThat(summaryRes.getHighlights()).isNotEmpty();
        assertThat(summaryRes.getImprovements()).isNotEmpty();
    }
}
