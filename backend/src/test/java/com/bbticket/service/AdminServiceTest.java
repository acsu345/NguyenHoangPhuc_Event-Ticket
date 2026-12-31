package com.bbticket.service;

import com.bbticket.dto.request.CategoryRequest;
import com.bbticket.dto.response.CategoryResponse;
import com.bbticket.dto.response.EventResponse;
import com.bbticket.dto.response.UserResponse;
import com.bbticket.entity.Category;
import com.bbticket.entity.Event;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.entity.enums.Role;
import com.bbticket.entity.enums.UserStatus;
import com.bbticket.exception.BadRequestException;
import com.bbticket.repository.CategoryRepository;
import com.bbticket.repository.EventRepository;
import com.bbticket.repository.UserRepository;
import com.bbticket.service.impl.AdminServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private EventRepository eventRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AdminServiceImpl adminService;

    @Test
    void createCategory_validName_generatesVietnameseSlug() {
        when(categoryRepository.existsByNameIgnoreCase("Giáo dục & Định hướng")).thenReturn(false);
        when(categoryRepository.existsBySlugIgnoreCase("giao-duc-dinh-huong")).thenReturn(false);
        when(categoryRepository.save(any(Category.class))).thenAnswer(inv -> {
            Category c = inv.getArgument(0);
            c.setId(6L);
            return c;
        });

        CategoryResponse res = adminService.createCategory(
                CategoryRequest.builder().name("Giáo dục & Định hướng").description("Hội thảo nghề nghiệp").build()
        );

        assertThat(res.getId()).isEqualTo(6L);
        assertThat(res.getSlug()).isEqualTo("giao-duc-dinh-huong");
        assertThat(res.getIsActive()).isTrue();
    }

    @Test
    void moderateEvent_pendingToApproved_updatesStatus() {
        Category cat = Category.builder().id(1L).name("Âm nhạc").slug("am-nhac").build();
        User org = User.builder().id(2L).fullName("BTC").role(Role.ORGANIZER).build();
        Event ev = Event.builder().id(5L).title("Concert").category(cat).organizer(org).status(EventStatus.PENDING).build();

        when(eventRepository.findWithDetailsById(5L)).thenReturn(Optional.of(ev));
        when(eventRepository.save(any(Event.class))).thenAnswer(inv -> inv.getArgument(0));

        EventResponse res = adminService.moderateEvent(5L, EventStatus.APPROVED);

        assertThat(res.getStatus()).isEqualTo(EventStatus.APPROVED);
    }

    @Test
    void updateUserStatus_lockAdmin_throwsBadRequest() {
        User admin = User.builder().id(1L).role(Role.ADMIN).status(UserStatus.ACTIVE).build();
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));

        assertThatThrownBy(() -> adminService.updateUserStatus(99L, 1L, UserStatus.LOCKED))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void updateUserStatus_lockAttendee_updatesToLocked() {
        User attendee = User.builder().id(3L).fullName("Minh Anh").role(Role.ATTENDEE).status(UserStatus.ACTIVE).build();
        when(userRepository.findById(3L)).thenReturn(Optional.of(attendee));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UserResponse res = adminService.updateUserStatus(1L, 3L, UserStatus.LOCKED);

        assertThat(res.getStatus()).isEqualTo(UserStatus.LOCKED);
    }
}
