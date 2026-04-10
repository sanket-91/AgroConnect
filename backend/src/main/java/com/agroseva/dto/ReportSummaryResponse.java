package com.agroseva.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ReportSummaryResponse {
    private long totalUsers;
    private long activeUsers;
    private long farmerUsers;
    private long totalShops;
    private long verifiedShops;
    private long pendingShops;
    private long totalProducts;
    private long totalFeedbacks;
    private long pendingFeedbacks;
    private LocalDateTime generatedAt;
}
