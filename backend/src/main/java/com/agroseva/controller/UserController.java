package com.agroseva.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.agroseva.dto.ApiResponse;
import com.agroseva.dto.AuthUserResponse;
import com.agroseva.dto.PageResponse;
import com.agroseva.dto.PasswordChangeRequest;
import com.agroseva.dto.ProfileUpdateRequest;
import com.agroseva.dto.UserDTO;
import com.agroseva.dto.UserLoginRequest;
import com.agroseva.dto.UserRegistrationRequest;
import com.agroseva.entity.UserRole;
import com.agroseva.repository.UserRepository;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/auth")
public class UserController {

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<UserDTO>> register(@Valid @RequestBody UserRegistrationRequest requestBody) {
        long start = System.currentTimeMillis();
        try {
            String email = normalizeEmail(requestBody.getEmail());
            String phone = requestBody.getPhone().trim();
            String name = requestBody.getName().trim();

            logger.info("Registration attempt for email: {}", email);

            if (userRepository.existsByEmail(email)) {
                logger.warn("Registration blocked: duplicate email {}", email);
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ApiResponse.error(HttpStatus.CONFLICT.value(), "Email already registered"));
            }

            if (userRepository.existsByPhone(phone)) {
                logger.warn("Registration blocked: duplicate phone {}", phone);
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ApiResponse.error(HttpStatus.CONFLICT.value(), "Phone already registered"));
            }

            UserRole role = resolveRole(requestBody.getRole());
            if (role == UserRole.ADMIN) {
                logger.warn("Registration blocked: admin role requested for {}", email);
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "Admin registration is not allowed"));
            }

            com.agroseva.entity.User user = new com.agroseva.entity.User();
            user.setName(name);
            user.setEmail(email);
            user.setPhone(phone);
            user.setDistrict(requestBody.getDistrict().trim());
            user.setRole(role);
            user.setPassword(passwordEncoder.encode(requestBody.getPassword()));
            user.setVerified(false);
            user.setActive(true);

            com.agroseva.entity.User savedUser = userRepository.save(user);
            logger.info("User registered successfully: {} with role: {} in {} ms",
                    savedUser.getEmail(), savedUser.getRole(), System.currentTimeMillis() - start);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new ApiResponse<>(HttpStatus.CREATED.value(), "User registered successfully",
                            toUserDTO(savedUser), true));

        } catch (IllegalArgumentException e) {
            logger.warn("Registration validation failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (DataIntegrityViolationException e) {
            logger.error("Registration failed due to data integrity violation", e);
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error(HttpStatus.CONFLICT.value(), "User already exists with provided details"));
        } catch (Exception e) {
            logger.error("Registration error", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Registration failed"));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthUserResponse>> login(
            @Valid @RequestBody UserLoginRequest loginRequest,
            HttpServletRequest request,
            HttpServletResponse response) {
        long start = System.currentTimeMillis();
        try {
            String email = normalizeEmail(loginRequest.getEmail());
            String password = loginRequest.getPassword();

            logger.info("Login attempt for email: {}", email);

            Optional<com.agroseva.entity.User> userOptional = userRepository.findByEmail(email);

            if (!userOptional.isPresent()) {
                logger.warn("Login failed: user not found for {}", email);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Invalid email or password"));
            }

            com.agroseva.entity.User user = userOptional.get();

            if (!Boolean.TRUE.equals(user.getActive())) {
                logger.warn("Login blocked: inactive account {}", email);
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "Account is inactive"));
            }

            if (!passwordEncoder.matches(password, user.getPassword())) {
                logger.warn("Login failed: invalid password for {}", email);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Invalid email or password"));
            }

            if (loginRequest.getUserType() != null && !loginRequest.getUserType().isBlank()) {
                UserRole requestedRole = resolveRole(loginRequest.getUserType());
                if (requestedRole != user.getRole()) {
                    logger.warn("Login blocked: user {} attempted role {} but account role is {}", email,
                            requestedRole, user.getRole());
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "Selected role does not match account"));
                }
            }

            HttpSession existingSession = request.getSession(false);
            if (existingSession != null) {
                existingSession.invalidate();
            }
            HttpSession session = request.getSession(true);
            session.setMaxInactiveInterval(30 * 60);
            session.setAttribute("userId", user.getId());
            session.setAttribute("userEmail", user.getEmail());
            session.setAttribute("userRole", user.getRole().name());

            List<GrantedAuthority> authorities = buildAuthorities(user.getRole());
            UserDetails principal = new org.springframework.security.core.userdetails.User(
                    user.getEmail(), user.getPassword(), authorities);
            UsernamePasswordAuthenticationToken authenticationToken
                    = new UsernamePasswordAuthenticationToken(principal, null, authorities);

            SecurityContext securityContext = SecurityContextHolder.createEmptyContext();
            securityContext.setAuthentication(authenticationToken);
            SecurityContextHolder.setContext(securityContext);
            HttpSessionSecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();
            securityContextRepository.saveContext(securityContext, request, response);
            session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, securityContext);

            // Rotate session id to prevent fixation and ensure the Set-Cookie is refreshed.
            try {
                request.changeSessionId();
            } catch (IllegalStateException ignored) {
                // Response may already be committed; keep the existing session id.
            }

            logger.info("Login successful for user: {} with role: {} in {} ms. Session: {}",
                    email, user.getRole(), System.currentTimeMillis() - start, session.getId());
            return ResponseEntity.ok(ApiResponse.success("Login successful", toAuthUserResponse(user, session)));
        } catch (IllegalArgumentException e) {
            logger.warn("Login validation failed for {}: {}", loginRequest.getEmail(), e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            logger.error("Login error", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Login failed"));
        }
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<UserDTO>> getUserById(@PathVariable Long id) {
        try {
            Optional<com.agroseva.entity.User> user = userRepository.findById(id);
            if (user.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success("User retrieved successfully", toUserDTO(user.get())));
            }
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "User not found"));
        } catch (Exception e) {
            logger.error("Error retrieving user by id: {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error retrieving user"));
        }
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<ApiResponse<UserDTO>> getUserByEmail(@PathVariable String email) {
        try {
            Optional<com.agroseva.entity.User> user = userRepository.findByEmail(normalizeEmail(email));
            if (user.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success("User retrieved successfully", toUserDTO(user.get())));
            }
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "User not found"));
        } catch (Exception e) {
            logger.error("Error retrieving user by email: {}", email, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error retrieving user"));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<?>> getAllUsers(
            @org.springframework.web.bind.annotation.RequestParam(required = false) Integer page,
            @org.springframework.web.bind.annotation.RequestParam(required = false) Integer size,
            @org.springframework.web.bind.annotation.RequestParam(required = false) String query,
            @org.springframework.web.bind.annotation.RequestParam(required = false) String role) {
        try {
            UserRole requestedRole = null;
            if (role != null && !role.isBlank()) {
                requestedRole = resolveRole(role);
            }

            if (page != null || size != null) {
                Pageable pageable = buildPageable(page, size, "createdAt", Sort.Direction.DESC);
                Page<UserDTO> usersPage = userRepository.searchUsers(safeTrim(query), requestedRole, pageable)
                        .map(this::toUserDTO);
                return ResponseEntity.ok(ApiResponse.success(
                        "Users retrieved successfully",
                        PageResponse.from(usersPage)));
            }

            List<UserDTO> users = userRepository.searchUsers(
                    safeTrim(query),
                    requestedRole,
                    Pageable.unpaged(Sort.by(Sort.Direction.ASC, "name")))
                    .stream()
                    .map(this::toUserDTO)
                    .toList();
            return ResponseEntity.ok(ApiResponse.success("Users retrieved successfully", users));
        } catch (Exception e) {
            logger.error("Error retrieving all users: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error retrieving users"));
        }
    }

    @PutMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<UserDTO>> updateUser(@PathVariable Long id, @RequestBody com.agroseva.entity.User userDetails) {
        try {
            Optional<com.agroseva.entity.User> user = userRepository.findById(id);
            if (user.isPresent()) {
                com.agroseva.entity.User existingUser = user.get();
                if (userDetails.getName() != null) {
                    existingUser.setName(userDetails.getName());
                }
                if (userDetails.getPhone() != null) {
                    existingUser.setPhone(userDetails.getPhone());
                }
                if (userDetails.getDistrict() != null) {
                    existingUser.setDistrict(userDetails.getDistrict());
                }

                com.agroseva.entity.User updatedUser = userRepository.save(existingUser);
                logger.info("User updated successfully: {} with id: {}", existingUser.getEmail(), id);
                return ResponseEntity.ok(ApiResponse.success("User updated successfully", toUserDTO(updatedUser)));
            }
            logger.warn("User not found for update: {}", id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "User not found"));
        } catch (Exception e) {
            logger.error("Error updating user: {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error updating user"));
        }
    }

    @DeleteMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        try {
            if (userRepository.existsById(id)) {
                userRepository.deleteById(id);
                logger.info("User deleted successfully with id: {}", id);
                return ResponseEntity.ok(ApiResponse.success("User deleted successfully", null));
            }
            logger.warn("User not found for deletion: {}", id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "User not found"));
        } catch (Exception e) {
            logger.error("Error deleting user: {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error deleting user"));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(HttpServletRequest request, HttpServletResponse response) {
        try {
            HttpSession session = request.getSession(false);
            if (session != null) {
                logger.info("Logout for session: {}", session.getId());
            }

            new SecurityContextLogoutHandler().logout(request, response, SecurityContextHolder.getContext().getAuthentication());
            SecurityContextHolder.clearContext();

            if (session != null) {
                try {
                    session.removeAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY);
                    session.invalidate();
                } catch (IllegalStateException ignored) {
                    // Session already invalidated by container/security handler.
                }
            }

            Cookie cookie = new Cookie("JSESSIONID", "");
            cookie.setHttpOnly(true);
            cookie.setPath("/");
            cookie.setMaxAge(0);
            cookie.setSecure(request.isSecure());
            response.addCookie(cookie);
            response.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
            response.setHeader("Pragma", "no-cache");
            response.setDateHeader("Expires", 0);

            logger.info("User logged out successfully");
            return ResponseEntity.ok(ApiResponse.success("Logged out successfully", null));
        } catch (Exception e) {
            logger.error("Logout error", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Logout failed"));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@RequestBody java.util.Map<String, String> payload) {
        try {
            String email = payload.get("email");
            String normalized = normalizeEmail(email);
            if (!EMAIL_PATTERN.matcher(normalized).matches()) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Invalid email format"));
            }

            Optional<com.agroseva.entity.User> userOpt = userRepository.findByEmail(normalized);
            // Always return success to avoid leaking which emails exist
            if (userOpt.isPresent()) {
                com.agroseva.entity.User user = userOpt.get();
                String token = generateResetToken();
                String hashedToken = hashToken(token);

                user.setResetToken(hashedToken);
                user.setResetTokenExpiry(java.time.LocalDateTime.now().plusHours(1));
                userRepository.save(user);
                logger.info("Password reset token generated for {}. Demo reset URL: {}",
                        normalized, "http://localhost:5500/pages/reset-password.html?token=" + token);
            }
            return ResponseEntity.ok(ApiResponse.success("If the email is registered, a reset link has been sent", null));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            logger.error("Forgot password error", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Could not process request"));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@RequestBody java.util.Map<String, String> payload) {
        try {
            String token = payload.get("token");
            String newPassword = payload.get("password");
            if (token == null || token.isBlank() || newPassword == null || newPassword.length() < 8) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Invalid token or password. Password must be at least 8 characters"));
            }

            String hashedToken = hashToken(token);
            Optional<com.agroseva.entity.User> userOpt = userRepository.findByResetToken(hashedToken);
            if (!userOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Invalid or expired token"));
            }

            com.agroseva.entity.User user = userOpt.get();
            if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(java.time.LocalDateTime.now())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Invalid or expired token"));
            }

            user.setPassword(passwordEncoder.encode(newPassword));
            user.setResetToken(null);
            user.setResetTokenExpiry(null);
            userRepository.save(user);
            logger.info("Password reset successful for user: {}", user.getEmail());
            return ResponseEntity.ok(ApiResponse.success("Password reset successful", null));
        } catch (Exception e) {
            logger.error("Reset password error", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Reset failed"));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<AuthUserResponse>> getCurrentUser(HttpServletRequest request) {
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

            Optional<com.agroseva.entity.User> userOptional = userRepository.findById(userId);
            if (userOptional.isEmpty()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            com.agroseva.entity.User user = userOptional.get();
            return ResponseEntity.ok(ApiResponse.success("Authenticated user retrieved", toAuthUserResponse(user, session)));
        } catch (Exception e) {
            logger.error("Failed to fetch current user", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Could not fetch current user"));
        }
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<AuthUserResponse>> updateProfile(
            @Valid @RequestBody ProfileUpdateRequest updateRequest,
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

            Optional<com.agroseva.entity.User> userOptional = userRepository.findById(userId);
            if (userOptional.isEmpty()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            com.agroseva.entity.User user = userOptional.get();
            user.setName(updateRequest.getName().trim());
            user.setPhone(updateRequest.getPhone().trim());
            if (updateRequest.getDistrict() != null) {
                user.setDistrict(updateRequest.getDistrict().trim());
            }
            if (updateRequest.getTaluka() != null) {
                user.setTaluka(updateRequest.getTaluka().trim());
            }
            if (updateRequest.getVillage() != null) {
                user.setVillage(updateRequest.getVillage().trim());
            }
            user.setUpdatedAt(java.time.LocalDateTime.now());

            com.agroseva.entity.User savedUser = userRepository.save(user);
            return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", toAuthUserResponse(savedUser, session)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            logger.error("Profile update failed", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Profile update failed"));
        }
    }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody PasswordChangeRequest requestBody,
            HttpServletRequest request) {
        try {
            if (!requestBody.getNewPassword().equals(requestBody.getConfirmPassword())) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Passwords do not match"));
            }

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

            Optional<com.agroseva.entity.User> userOptional = userRepository.findById(userId);
            if (userOptional.isEmpty()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            com.agroseva.entity.User user = userOptional.get();
            if (!passwordEncoder.matches(requestBody.getCurrentPassword(), user.getPassword())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Current password is incorrect"));
            }

            user.setPassword(passwordEncoder.encode(requestBody.getNewPassword()));
            user.setUpdatedAt(java.time.LocalDateTime.now());
            userRepository.save(user);

            return ResponseEntity.ok(ApiResponse.success("Password updated successfully", null));
        } catch (Exception e) {
            logger.error("Password update failed", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Password update failed"));
        }
    }

    private String normalizeEmail(String email) {
        if (email == null) {
            throw new IllegalArgumentException("Email is required");
        }
        String normalized = email.trim().toLowerCase();
        if (normalized.isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }
        return normalized;
    }

    private UserRole resolveRole(String roleValue) {
        if (roleValue == null || roleValue.isBlank()) {
            return UserRole.FARMER;
        }
        String normalizedRole = roleValue.trim().toUpperCase();
        if ("USER".equals(normalizedRole)) {
            return UserRole.FARMER;
        }
        try {
            return UserRole.valueOf(normalizedRole);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid role. Allowed values: ADMIN, SHOPKEEPER, FARMER");
        }
    }

    private Pageable buildPageable(Integer page, Integer size, String defaultSortField, Sort.Direction defaultDirection) {
        int safePage = page == null || page < 0 ? 0 : page;
        int safeSize = size == null || size <= 0 ? 20 : Math.min(size, 100);
        return PageRequest.of(safePage, safeSize, Sort.by(defaultDirection, defaultSortField));
    }

    private String safeTrim(String value) {
        return value == null ? null : value.trim();
    }

    private String generateResetToken() {
        byte[] bytes = new byte[32];
        new java.security.SecureRandom().nextBytes(bytes);
        return java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hashToken(String token) {
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(token.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }

    private List<GrantedAuthority> buildAuthorities(UserRole role) {
        List<GrantedAuthority> authorities = new ArrayList<>();
        authorities.add(new SimpleGrantedAuthority("ROLE_" + role.name()));
        if (role == UserRole.FARMER) {
            authorities.add(new SimpleGrantedAuthority("ROLE_USER"));
        }
        return authorities;
    }

    private AuthUserResponse toAuthUserResponse(com.agroseva.entity.User user, HttpSession session) {
        return new AuthUserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name(),
                session.getId(),
                user.getPhone(),
                user.getDistrict(),
                user.getTaluka(),
                user.getVillage());
    }

    private UserDTO toUserDTO(com.agroseva.entity.User user) {
        return new UserDTO(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getDistrict(),
                user.getTaluka(),
                user.getVillage(),
                user.getRole() == null ? null : user.getRole().name(),
                user.getVerified(),
                user.getActive(),
                user.getCreatedAt());
    }
}
