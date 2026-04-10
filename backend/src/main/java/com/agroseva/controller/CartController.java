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
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.agroseva.dto.ApiResponse;
import com.agroseva.dto.CartDTO;
import com.agroseva.dto.CartItemDTO;
import com.agroseva.dto.CartItemRequest;
import com.agroseva.entity.Cart;
import com.agroseva.entity.CartItem;
import com.agroseva.entity.Product;
import com.agroseva.entity.User;
import com.agroseva.repository.CartRepository;
import com.agroseva.repository.CartItemRepository;
import com.agroseva.repository.ProductRepository;
import com.agroseva.repository.UserRepository;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;


@RestController
@RequestMapping("/cart")
public class CartController {

    private static final Logger logger = LoggerFactory.getLogger(CartController.class);

    @Autowired
    private CartRepository cartRepository;
    
    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Get current user's cart
     */
    @GetMapping
    public ResponseEntity<ApiResponse<CartDTO>> getCart(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromSession(request);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            Optional<Cart> cartOpt = cartRepository.findByUserId(userId);
            Cart cart = cartOpt.orElseGet(() -> {
                Cart newCart = new Cart();
                Optional<User> userOpt = userRepository.findById(userId);
                if (userOpt.isPresent()) {
                    newCart.setUser(userOpt.get());
                    return cartRepository.save(newCart);
                }
                return null;
            });

            if (cart == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "User not found"));
            }

            return ResponseEntity.ok(ApiResponse.success("Cart retrieved successfully", toCartDTO(cart)));
        } catch (Exception e) {
            logger.error("Error retrieving cart", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error retrieving cart"));
        }
    }

    /**
     * Add item to cart
     */
    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartDTO>> addToCart(
            @RequestBody CartItemRequest request,
            HttpServletRequest httpRequest) {
        try {
            Long userId = getUserIdFromSession(httpRequest);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            Optional<Product> productOpt = productRepository.findById(request.getProductId());
            if (productOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Product not found"));
            }

            Product product = productOpt.get();

            Optional<Cart> cartOpt = cartRepository.findByUserId(userId);
            Cart cart = cartOpt.orElseGet(() -> {
                Cart newCart = new Cart();
                Optional<User> userOpt = userRepository.findById(userId);
                if (userOpt.isPresent()) {
                    newCart.setUser(userOpt.get());
                }
                return cartRepository.save(newCart);
            });

            // Check if item already in cart
            Optional<CartItem> existingItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), request.getProductId());

            CartItem cartItem;
            if (existingItem.isPresent()) {
                cartItem = existingItem.get();
                cartItem.setQuantity(cartItem.getQuantity() + request.getQuantity());
            } else {
                cartItem = new CartItem();
                cartItem.setCart(cart);
                cartItem.setProduct(product);
                cartItem.setQuantity(request.getQuantity());
                cartItem.setUnitPrice(product.getPrice());
            }

            cartItemRepository.save(cartItem);
            cart.setUpdatedAt(java.time.LocalDateTime.now());
            cartRepository.save(cart);

            logger.info("Item added to cart for user: {} product: {}", userId, request.getProductId());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Item added to cart successfully", toCartDTO(cart), true));
        } catch (Exception e) {
            logger.error("Error adding item to cart", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error adding item to cart"));
        }
    }

    /**
     * Update cart item quantity
     */
    @PutMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartDTO>> updateCartItem(
            @PathVariable Long itemId,
            @RequestBody CartItemRequest request,
            HttpServletRequest httpRequest) {
        try {
            Long userId = getUserIdFromSession(httpRequest);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            Optional<CartItem> itemOpt = cartItemRepository.findById(itemId);
            if (itemOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Cart item not found"));
            }

            CartItem item = itemOpt.get();

            // Verify this item belongs to user's cart
            if (!item.getCart().getUser().getId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "Unauthorized"));
            }

            item.setQuantity(request.getQuantity());
            cartItemRepository.save(item);

            Optional<Cart> cartOpt = cartRepository.findByUserId(userId);
            if (cartOpt.isPresent()) {
                cartOpt.get().setUpdatedAt(java.time.LocalDateTime.now());
                cartRepository.save(cartOpt.get());
            }

            logger.info("Cart item updated for user: {}", userId);

            return ResponseEntity.ok(ApiResponse.success("Cart item updated successfully", toCartDTO(cartOpt.get())));
        } catch (Exception e) {
            logger.error("Error updating cart item", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error updating cart item"));
        }
    }

    /**
     * Remove item from cart
     */
    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartDTO>> removeFromCart(
            @PathVariable Long itemId,
            HttpServletRequest httpRequest) {
        try {
            Long userId = getUserIdFromSession(httpRequest);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            Optional<CartItem> itemOpt = cartItemRepository.findById(itemId);
            if (itemOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Cart item not found"));
            }

            CartItem item = itemOpt.get();

            // Verify this item belongs to user's cart
            if (!item.getCart().getUser().getId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "Unauthorized"));
            }

            cartItemRepository.deleteById(itemId);

            Optional<Cart> cartOpt = cartRepository.findByUserId(userId);
            if (cartOpt.isPresent()) {
                cartOpt.get().setUpdatedAt(java.time.LocalDateTime.now());
                cartRepository.save(cartOpt.get());
            }

            logger.info("Item removed from cart for user: {}", userId);

            return ResponseEntity.ok(ApiResponse.success("Item removed from cart successfully", toCartDTO(cartOpt.get())));
        } catch (Exception e) {
            logger.error("Error removing item from cart", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error removing item from cart"));
        }
    }

    /**
     * Clear entire cart
     */
    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromSession(request);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            Optional<Cart> cartOpt = cartRepository.findByUserId(userId);
            if (cartOpt.isPresent()) {
                Cart cart = cartOpt.get();
                cart.clearCart();
                cart.setUpdatedAt(java.time.LocalDateTime.now());
                cartRepository.save(cart);
            }

            logger.info("Cart cleared for user: {}", userId);

            return ResponseEntity.ok(ApiResponse.success("Cart cleared successfully", null));
        } catch (Exception e) {
            logger.error("Error clearing cart", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error clearing cart"));
        }
    }

    // Helper methods
    private Long getUserIdFromSession(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) return null;
        Object userIdObj = session.getAttribute("userId");
        return (userIdObj instanceof Long) ? (Long) userIdObj : null;
    }

    private CartDTO toCartDTO(Cart cart) {
        CartDTO dto = new CartDTO();
        dto.setId(cart.getId());
        dto.setUserId(cart.getUser().getId());
        dto.setItems(cart.getItems().stream()
                .map(this::toCartItemDTO)
                .collect(Collectors.toList()));
        dto.setTotalItems(cart.getTotalItems());
        dto.setTotalPrice(cart.getTotalPrice());
        dto.setCreatedAt(cart.getCreatedAt());
        dto.setUpdatedAt(cart.getUpdatedAt());
        return dto;
    }

    private CartItemDTO toCartItemDTO(CartItem item) {
        CartItemDTO dto = new CartItemDTO();
        dto.setId(item.getId());
        dto.setProductId(item.getProduct().getId());
        dto.setProductName(item.getProduct().getName());
        dto.setCategory(item.getProduct().getCategory());
        dto.setQuantity(item.getQuantity());
        dto.setUnitPrice(item.getUnitPrice());
        dto.setTotalPrice(item.getTotalPrice());
        dto.setAddedAt(item.getAddedAt());
        return dto;
    }
}
