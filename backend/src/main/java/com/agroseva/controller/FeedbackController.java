package com.agroseva.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.agroseva.dto.ApiResponse;
import com.agroseva.entity.Feedback;
import com.agroseva.entity.FeedbackStatus;
import com.agroseva.repository.FeedbackRepository;

@RestController
@RequestMapping("/feedbacks")
public class FeedbackController {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Feedback>>> getAllFeedbacks() {
        List<Feedback> feedbacks = feedbackRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success("Feedbacks retrieved successfully", feedbacks));
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Feedback>> getFeedbackById(@PathVariable Long id) {
        Optional<Feedback> feedback = feedbackRepository.findById(id);
        if (feedback.isPresent()) {
            return ResponseEntity.ok(ApiResponse.success("Feedback retrieved successfully", feedback.get()));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Feedback not found"));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<ApiResponse<List<Feedback>>> getFeedbacksByStatus(@PathVariable FeedbackStatus status) {
        List<Feedback> feedbacks = feedbackRepository.findByStatusEnumValue(status.name());
        return ResponseEntity.ok(ApiResponse.success("Feedbacks retrieved successfully", feedbacks));
    }

    @GetMapping("/district/{district}")
    public ResponseEntity<ApiResponse<List<Feedback>>> getFeedbacksByDistrict(@PathVariable String district) {
        List<Feedback> feedbacks = feedbackRepository.findByDistrict(district);
        return ResponseEntity.ok(ApiResponse.success("Feedbacks retrieved successfully", feedbacks));
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<ApiResponse<List<Feedback>>> getFeedbacksByEmail(@PathVariable String email) {
        List<Feedback> feedbacks = feedbackRepository.findByEmailOrderByCreatedAtDesc(email);
        return ResponseEntity.ok(ApiResponse.success("Feedbacks retrieved successfully", feedbacks));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Feedback>> submitFeedback(@RequestBody Feedback feedback) {
        Feedback savedFeedback = feedbackRepository.save(feedback);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Feedback submitted successfully", savedFeedback, true));
    }

    @PutMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Feedback>> updateFeedback(@PathVariable Long id, @RequestBody Feedback feedbackDetails) {
        Optional<Feedback> feedback = feedbackRepository.findById(id);
        if (feedback.isPresent()) {
            Feedback existingFeedback = feedback.get();
            if (feedbackDetails.getStatus() != null) {
                existingFeedback.setStatus(feedbackDetails.getStatus());
                if (feedbackDetails.getStatus() == FeedbackStatus.RESOLVED) {
                    existingFeedback.setResolvedAt(java.time.LocalDateTime.now());
                }
            }
            if (feedbackDetails.getMessage() != null) {
                existingFeedback.setMessage(feedbackDetails.getMessage());
            }
            if (feedbackDetails.getAdminResponse() != null) {
                existingFeedback.setAdminResponse(feedbackDetails.getAdminResponse());
                existingFeedback.setRespondedAt(java.time.LocalDateTime.now());
            }

            Feedback updatedFeedback = feedbackRepository.save(existingFeedback);
            return ResponseEntity.ok(ApiResponse.success("Feedback updated successfully", updatedFeedback));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Feedback not found"));
    } 
 
    @DeleteMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Void>> deleteFeedback(@PathVariable Long id) {
        if (feedbackRepository.existsById(id)) {
            feedbackRepository.deleteById(id);
            return ResponseEntity.ok(ApiResponse.success("Feedback deleted successfully", null));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Feedback not found"));
    }
}
