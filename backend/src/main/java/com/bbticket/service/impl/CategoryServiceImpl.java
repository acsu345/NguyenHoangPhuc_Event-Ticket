package com.bbticket.service.impl;

import com.bbticket.dto.response.CategoryResponse;
import com.bbticket.repository.CategoryRepository;
import com.bbticket.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getActiveCategories() {
        return categoryRepository.findByIsActiveTrueOrderByIdAsc()
                .stream()
                .map(CategoryResponse::from)
                .toList();
    }
}
