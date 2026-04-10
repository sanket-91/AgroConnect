package com.agroseva.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.agroseva.dto.ApiResponse;
import com.agroseva.dto.ReviewCreateRequest;
import com.agroseva.dto.ReviewDTO;
import com.agroseva.entity.Review;
import com.agroseva.entity.Shop;
import com.agroseva.entity.User;
import com.agroseva.repository.ReviewRepository;
import com.agroseva.repository.ShopRepository;
import com.agroseva.repository.UserRepository;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/reviews")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private ShopRepository shopRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<ReviewDTO>> createOrUpdateReview(
            @Valid @RequestBody ReviewCreateRequest requestBody,
            HttpServletRequest request) {
        try {
            HttpSession session = request.getSession(false);
            if (session == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            Object userIdObj = session.getAttribute("userId");
            if (!(userIdObj instanceof Long userId)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            String role = String.valueOf(session.getAttribute("userRole"));
            if (!"FARMER".equalsIgnoreCase(role) && !"USER".equalsIgnoreCase(role)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "Only farmers can submit reviews"));
            }

            Optional<User> userOpt = userRepository.findById(userId);
            if (userOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            Optional<Shop> shopOpt = shopRepository.findById(requestBody.getShopId());
            if (shopOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Shop not found"));
            }

            User user = userOpt.get();
            Shop shop = shopOpt.get();

            boolean created = false;
            Review review = reviewRepository.findByShopIdAndUserId(shop.getId(), user.getId())
                    .orElseGet(() -> {
                        Review r = new Review();
                        r.setShop(shop);
                        r.setUser(user);
                        r.setCreatedAt(LocalDateTime.now());
                        return r;
                    });

            if (review.getId() == null) {
                created = true;
            }

            Integer previousRating = review.getRating();
            review.setRating(requestBody.getRating());
            String comment = requestBody.getComment();
            review.setComment(comment == null ? null : comment.trim());

            Review saved = reviewRepository.save(review);

            // Maintain a cached average rating in Shop to keep UI stable (and avoid needing to scan all reviews).
            int currentCount = shop.getReviewCount() == null ? 0 : shop.getReviewCount();
            double currentAvg = shop.getRating() == null ? 0.0 : shop.getRating();
            int newRating = saved.getRating() == null ? 0 : saved.getRating();

            if (created) {
                int newCount = currentCount + 1;
                double newAvg = newCount == 0 ? 0.0 : ((currentAvg * currentCount) + newRating) / newCount;
                shop.setReviewCount(newCount);
                shop.setRating(round1(newAvg));
            } else if (previousRating != null && currentCount > 0) {
                double newAvg = ((currentAvg * currentCount) - previousRating + newRating) / currentCount;
                shop.setRating(round1(newAvg));
            } else if (currentCount > 0) {
                // Fallback: best effort update when previous rating is missing.
                double newAvg = ((currentAvg * currentCount) + newRating) / (currentCount + 1);
                shop.setReviewCount(currentCount + 1);
                shop.setRating(round1(newAvg));
            }

            shop.setUpdatedAt(LocalDateTime.now());
            shopRepository.save(shop);

            ReviewDTO dto = new ReviewDTO(
                    saved.getId(),
                    shop.getId(),
                    user.getId(),
                    saved.getRating(),
                    saved.getComment(),
                    saved.getCreatedAt());

            String message = created ? "Review submitted successfully" : "Review updated successfully";
            HttpStatus status = created ? HttpStatus.CREATED : HttpStatus.OK;
            return ResponseEntity.status(status)
                    .body(new ApiResponse<>(status.value(), message, dto, true));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Could not submit review"));
        }
    }

    @GetMapping("/shop/{shopId}")
    public ResponseEntity<ApiResponse<List<ReviewDTO>>> getReviewsByShop(@PathVariable Long shopId) {
        try {
            if (!shopRepository.existsById(shopId)) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Shop not found"));
            }

            List<ReviewDTO> reviews = reviewRepository.findByShopIdOrderByCreatedAtDesc(shopId).stream()
                    .map((r) -> new ReviewDTO(
                            r.getId(),
                            r.getShop() != null ? r.getShop().getId() : null,
                            r.getUser() != null ? r.getUser().getId() : null,
                            r.getRating(),
                            r.getComment(),
                            r.getCreatedAt()))
                    .toList();

            return ResponseEntity.ok(ApiResponse.success("Reviews retrieved successfully", reviews));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Could not fetch reviews"));
        }
    }

    private double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
