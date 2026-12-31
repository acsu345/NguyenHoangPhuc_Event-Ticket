package com.bbticket.service.impl;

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
import com.bbticket.exception.ResourceNotFoundException;
import com.bbticket.repository.CategoryRepository;
import com.bbticket.repository.EventRepository;
import com.bbticket.repository.UserRepository;
import com.bbticket.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final CategoryRepository categoryRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAllByOrderByIdAsc()
                .stream()
                .map(CategoryResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public CategoryResponse createCategory(CategoryRequest request) {
        String name = request.getName().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("Danh mục \"" + name + "\" đã tồn tại");
        }

        String baseSlug = toSlug(name);
        String slug = baseSlug;
        int suffix = 1;
        while (categoryRepository.existsBySlugIgnoreCase(slug)) {
            slug = baseSlug + "-" + (++suffix);
        }

        Category category = Category.builder()
                .name(name)
                .slug(slug)
                .description(request.getDescription() != null ? request.getDescription().trim() : "")
                .icon(request.getIcon() != null && !request.getIcon().isBlank() ? request.getIcon().trim() : "category")
                .isActive(request.getIsActive() != null ? request.getIsActive() : Boolean.TRUE)
                .build();

        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public CategoryResponse updateCategory(Long categoryId, CategoryRequest request) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục"));

        String name = request.getName().trim();
        if (!category.getName().equalsIgnoreCase(name) && categoryRepository.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("Danh mục \"" + name + "\" đã tồn tại");
        }

        category.setName(name);
        if (request.getDescription() != null) {
            category.setDescription(request.getDescription().trim());
        }
        if (request.getIcon() != null && !request.getIcon().isBlank()) {
            category.setIcon(request.getIcon().trim());
        }
        if (request.getIsActive() != null) {
            category.setIsActive(request.getIsActive());
        }

        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public CategoryResponse toggleCategory(Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục"));
        category.setIsActive(!Boolean.TRUE.equals(category.getIsActive()));
        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public void deactivateCategory(Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục"));
        category.setIsActive(Boolean.FALSE);
        categoryRepository.save(category);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EventResponse> getAllEvents(EventStatus status) {
        List<Event> events = status == null
                ? eventRepository.findAllByOrderByCreatedAtDesc()
                : eventRepository.findAllByOrderByCreatedAtDesc().stream()
                        .filter(ev -> ev.getStatus() == status)
                        .toList();
        return events.stream().map(EventResponse::from).toList();
    }

    @Override
    @Transactional
    public EventResponse moderateEvent(Long eventId, EventStatus status) {
        Event event = eventRepository.findWithDetailsById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện"));
        event.setStatus(status);
        return EventResponse.from(eventRepository.save(event));
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAllByOrderByIdAsc()
                .stream()
                .map(UserResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public UserResponse updateUserStatus(Long adminId, Long targetUserId, UserStatus status) {
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản người dùng"));

        if (target.getId().equals(adminId)) {
            throw new BadRequestException("Không thể tự thay đổi trạng thái tài khoản Quản trị viên đang đăng nhập");
        }
        if (target.getRole() == Role.ADMIN && status == UserStatus.LOCKED) {
            throw new BadRequestException("Không thể khóa tài khoản Quản trị viên");
        }

        target.setStatus(status);
        return UserResponse.from(userRepository.save(target));
    }

    private String toSlug(String input) {
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replace('đ', 'd')
                .replace('Đ', 'd')
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        return normalized.isBlank() ? "danh-muc" : normalized;
    }
}
