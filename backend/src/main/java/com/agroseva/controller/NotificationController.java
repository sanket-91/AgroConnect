package com.agroseva.controller;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.agroseva.dto.ApiResponse;
import com.agroseva.dto.NotificationDTO;
import com.agroseva.entity.Notification;
import com.agroseva.repository.NotificationRepository;
import com.agroseva.repository.UserRepository;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private static final Logger logger = LoggerFactory.getLogger(NotificationController.class);

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Get user's notifications
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<NotificationDTO>>> getUserNotifications(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromSession(request);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            List<NotificationDTO> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                    .map(this::toNotificationDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(ApiResponse.success("Notifications retrieved successfully", notifications));
        } catch (Exception e) {
            logger.error("Error retrieving notifications", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error retrieving notifications"));
        }
    }

    /**
     * Get unread notifications count
     */
    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromSession(request);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            long unreadCount = notificationRepository.countByUserIdAndIsReadFalse(userId);
            return ResponseEntity.ok(ApiResponse.success("Unread count retrieved", unreadCount));
        } catch (Exception e) {
            logger.error("Error retrieving unread count", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error retrieving unread count"));
        }
    }

    /**
     * Get unread notifications only
     */
    @GetMapping("/unread")
    public ResponseEntity<ApiResponse<List<NotificationDTO>>> getUnreadNotifications(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromSession(request);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            List<NotificationDTO> unreadNotifications = notificationRepository.findByUserIdAndIsReadFalse(userId).stream()
                    .map(this::toNotificationDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(ApiResponse.success("Unread notifications retrieved successfully", unreadNotifications));
        } catch (Exception e) {
            logger.error("Error retrieving unread notifications", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error retrieving unread notifications"));
        }
    }

    /**
     * Mark notification as read
     */
    @PutMapping("/{id:\\d+}/read")
    public ResponseEntity<ApiResponse<NotificationDTO>> markAsRead(@PathVariable Long id, HttpServletRequest request) {
        try {
            Long userId = getUserIdFromSession(request);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            Optional<Notification> notifOpt = notificationRepository.findById(id);
            if (notifOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Notification not found"));
            }

            Notification notification = notifOpt.get();
            if (!notification.getUser().getId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "Unauthorized"));
            }

            notification.markAsRead();
            Notification updated = notificationRepository.save(notification);

            logger.info("Notification marked as read for user: {}", userId);

            return ResponseEntity.ok(ApiResponse.success("Notification marked as read", toNotificationDTO(updated)));
        } catch (Exception e) {
            logger.error("Error marking notification as read", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error marking notification as read"));
        }
    }

    /**
     * Delete notification
     */
    @DeleteMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Void>> deleteNotification(@PathVariable Long id, HttpServletRequest request) {
        try {
            Long userId = getUserIdFromSession(request);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            Optional<Notification> notifOpt = notificationRepository.findById(id);
            if (notifOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Notification not found"));
            }

            Notification notification = notifOpt.get();
            if (!notification.getUser().getId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "Unauthorized"));
            }

            notificationRepository.deleteById(id);

            logger.info("Notification deleted for user: {}", userId);

            return ResponseEntity.ok(ApiResponse.success("Notification deleted successfully", null));
        } catch (Exception e) {
            logger.error("Error deleting notification", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error deleting notification"));
        }
    }

    /**
     * Mark all notifications as read
     */
    @PutMapping("/mark-all-read")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromSession(request);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            List<Notification> unreadNotifications = notificationRepository.findByUserIdAndIsReadFalse(userId);
            for (Notification notification : unreadNotifications) {
                notification.markAsRead();
            }
            notificationRepository.saveAll(unreadNotifications);

            logger.info("All notifications marked as read for user: {}", userId);

            return ResponseEntity.ok(ApiResponse.success("All notifications marked as read", null));
        } catch (Exception e) {
            logger.error("Error marking all notifications as read", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error marking notifications as read"));
        }
    }

    // Helper methods
    private Long getUserIdFromSession(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) {
            return null;
        }
        Object userIdObj = session.getAttribute("userId");
        return (userIdObj instanceof Long) ? (Long) userIdObj : null;
    }

    private NotificationDTO toNotificationDTO(Notification notification) {
        NotificationDTO dto = new NotificationDTO();
        dto.setId(notification.getId());
        dto.setUserId(notification.getUser().getId());
        dto.setType(notification.getType().name());
        dto.setTitle(notification.getTitle());
        dto.setMessage(notification.getMessage());
        dto.setRelatedEntityId(notification.getRelatedEntityId());
        dto.setRelatedEntityType(notification.getRelatedEntityType());
        dto.setIsRead(notification.getIsRead());
        dto.setCreatedAt(notification.getCreatedAt());
        dto.setReadAt(notification.getReadAt());
        return dto;
    }
}
