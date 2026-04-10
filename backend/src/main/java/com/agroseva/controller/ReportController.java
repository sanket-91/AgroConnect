package com.agroseva.controller;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.agroseva.dto.ApiResponse;
import com.agroseva.dto.ReportSummaryResponse;
import com.agroseva.entity.FeedbackStatus;
import com.agroseva.entity.UserRole;
import com.agroseva.repository.FeedbackRepository;
import com.agroseva.repository.ProductRepository;
import com.agroseva.repository.ShopRepository;
import com.agroseva.repository.UserRepository;

@RestController
@RequestMapping("/reports")
public class ReportController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ShopRepository shopRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private FeedbackRepository feedbackRepository;

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<ReportSummaryResponse>> getSummary() {
        long totalUsers = userRepository.count();
        long activeUsers = userRepository.countByActiveTrue();
        long farmerUsers = userRepository.countByRole(UserRole.FARMER);
        long totalShops = shopRepository.count();
        long verifiedShops = shopRepository.countByVerifiedTrue();
        long pendingShops = Math.max(0, totalShops - verifiedShops);
        long totalProducts = productRepository.count();
        long totalFeedbacks = feedbackRepository.count();
        long pendingFeedbacks = feedbackRepository.countByStatusEnumValue(FeedbackStatus.PENDING.name());

        ReportSummaryResponse summary = new ReportSummaryResponse(
                totalUsers,
                activeUsers,
                farmerUsers,
                totalShops,
                verifiedShops,
                pendingShops,
                totalProducts,
                totalFeedbacks,
                pendingFeedbacks,
                LocalDateTime.now());

        return ResponseEntity.ok(ApiResponse.success("Report summary generated", summary));
    }
}
