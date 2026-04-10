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
import com.agroseva.dto.CreateOrderRequest;
import com.agroseva.dto.OrderDTO;
import com.agroseva.dto.OrderItemDTO;
import com.agroseva.dto.UpdateOrderStatusRequest;
import com.agroseva.entity.Cart;
import com.agroseva.entity.CartItem;
import com.agroseva.entity.Order;
import com.agroseva.entity.OrderItem;
import com.agroseva.entity.OrderStatus;
import com.agroseva.entity.Product;
import com.agroseva.entity.User;
import com.agroseva.repository.CartRepository;
import com.agroseva.repository.OrderItemRepository;
import com.agroseva.repository.OrderRepository;
import com.agroseva.repository.ShopRepository;
import com.agroseva.repository.UserRepository;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/orders")
public class OrderController {

    private static final Logger logger = LoggerFactory.getLogger(OrderController.class);

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ShopRepository shopRepository;

    /**
     * Get all orders (admin only)
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<OrderDTO>>> getAllOrders() {
        try {
            List<OrderDTO> orders = orderRepository.findAll().stream()
                    .map(this::toOrderDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(ApiResponse.success("Orders retrieved successfully", orders));
        } catch (Exception e) {
            logger.error("Error retrieving all orders", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error retrieving orders"));
        }
    }

    /**
     * Get user's orders
     */
    @GetMapping("/user")
    public ResponseEntity<ApiResponse<List<OrderDTO>>> getUserOrders(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromSession(request);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            List<OrderDTO> orders = orderRepository.findRecentOrdersByUser(userId).stream()
                    .map(this::toOrderDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(ApiResponse.success("User orders retrieved successfully", orders));
        } catch (Exception e) {
            logger.error("Error retrieving user orders", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error retrieving orders"));
        }
    }

    /**
     * Get shop's orders (for shopkeeper)
     */
    @GetMapping("/shop/{shopId}")
    public ResponseEntity<ApiResponse<List<OrderDTO>>> getShopOrders(@PathVariable Long shopId) {
        try {
            List<OrderDTO> orders = orderRepository.findByShopId(shopId).stream()
                    .map(this::toOrderDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(ApiResponse.success("Shop orders retrieved successfully", orders));
        } catch (Exception e) {
            logger.error("Error retrieving shop orders", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error retrieving orders"));
        }
    }

    /**
     * Get order by ID
     */
    @GetMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<OrderDTO>> getOrderById(@PathVariable Long id) {
        try {
            Optional<Order> orderOpt = orderRepository.findById(id);
            if (orderOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Order not found"));
            }

            return ResponseEntity.ok(ApiResponse.success("Order retrieved successfully", toOrderDTO(orderOpt.get())));
        } catch (Exception e) {
            logger.error("Error retrieving order", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error retrieving order"));
        }
    }

    /**
     * Create order from cart
     */
    @PostMapping
    public ResponseEntity<ApiResponse<OrderDTO>> createOrder(
            @RequestBody CreateOrderRequest request,
            HttpServletRequest httpRequest) {
        try {
            Long userId = getUserIdFromSession(httpRequest);
            if (userId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(HttpStatus.UNAUTHORIZED.value(), "Authentication required"));
            }

            Optional<User> userOpt = userRepository.findById(userId);
            if (userOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "User not found"));
            }

            Optional<Cart> cartOpt = cartRepository.findByUserId(userId);
            if (cartOpt.isEmpty() || cartOpt.get().getItems().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Cart is empty"));
            }

            Cart cart = cartOpt.get();
            Order order = new Order();
            order.setUser(userOpt.get());
            order.setNotes(request.getNotes());
            order.setStatus(OrderStatus.PENDING);
            order.setCreatedAt(java.time.LocalDateTime.now());
            order.setUpdatedAt(java.time.LocalDateTime.now());

            // Get first product's shop (assuming all products from same shop in simple implementation)
            Product firstProduct = cart.getItems().get(0).getProduct();
            if (firstProduct.getShop() != null) {
                order.setShop(firstProduct.getShop());
            }

            // Convert cart items to order items
            for (CartItem cartItem : cart.getItems()) {
                OrderItem orderItem = new OrderItem();
                orderItem.setOrder(order);
                orderItem.setProduct(cartItem.getProduct());
                orderItem.setProductName(cartItem.getProduct().getName());
                orderItem.setQuantity(cartItem.getQuantity());
                orderItem.setUnitPrice(cartItem.getUnitPrice());
                orderItem.calculateTotal();
                order.addItem(orderItem);
            }

            order.updateTotal();
            Order savedOrder = orderRepository.save(order);

            // Clear cart after order creation
            cart.clearCart();
            cart.setUpdatedAt(java.time.LocalDateTime.now());
            cartRepository.save(cart);

            logger.info("Order created successfully for user: {} with id: {}", userId, savedOrder.getId());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Order created successfully", toOrderDTO(savedOrder), true));
        } catch (Exception e) {
            logger.error("Error creating order", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error creating order"));
        }
    }

    /**
     * Update order status
     */
    @PutMapping("/{id:\\d+}/status")
    public ResponseEntity<ApiResponse<OrderDTO>> updateOrderStatus(
            @PathVariable Long id,
            @RequestBody UpdateOrderStatusRequest request) {
        try {
            Optional<Order> orderOpt = orderRepository.findById(id);
            if (orderOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Order not found"));
            }

            Order order = orderOpt.get();
            try {
                order.setStatus(OrderStatus.valueOf(request.getStatus().toUpperCase()));
                order.setUpdatedAt(java.time.LocalDateTime.now());
                Order updatedOrder = orderRepository.save(order);
                logger.info("Order status updated for order id: {} to status: {}", id, request.getStatus());
                return ResponseEntity.ok(ApiResponse.success("Order status updated successfully", toOrderDTO(updatedOrder)));
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Invalid order status"));
            }
        } catch (Exception e) {
            logger.error("Error updating order status", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error updating order"));
        }
    }

    /**
     * Delete order (for admins)
     */
    @DeleteMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Void>> deleteOrder(@PathVariable Long id) {
        try {
            Optional<Order> orderOpt = orderRepository.findById(id);
            if (orderOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Order not found"));
            }

            orderRepository.deleteById(id);
            logger.info("Order deleted with id: {}", id);
            return ResponseEntity.ok(ApiResponse.success("Order deleted successfully", null));
        } catch (Exception e) {
            logger.error("Error deleting order", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Error deleting order"));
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

    private OrderDTO toOrderDTO(Order order) {
        OrderDTO dto = new OrderDTO();
        dto.setId(order.getId());
        dto.setUserId(order.getUser().getId());
        dto.setShopId(order.getShop() != null ? order.getShop().getId() : null);
        dto.setShopName(order.getShop() != null ? order.getShop().getName() : "N/A");
        dto.setTotalAmount(order.getTotalAmount());
        dto.setStatus(order.getStatus().name());
        dto.setItems(order.getItems().stream()
                .map(this::toOrderItemDTO)
                .collect(Collectors.toList()));
        dto.setTotalItems(order.getTotalItems());
        dto.setNotes(order.getNotes());
        dto.setCreatedAt(order.getCreatedAt());
        dto.setUpdatedAt(order.getUpdatedAt());
        return dto;
    }

    private OrderItemDTO toOrderItemDTO(OrderItem item) {
        OrderItemDTO dto = new OrderItemDTO();
        dto.setId(item.getId());
        dto.setProductId(item.getProduct() != null ? item.getProduct().getId() : null);
        dto.setProductName(item.getProductName());
        dto.setQuantity(item.getQuantity());
        dto.setUnitPrice(item.getUnitPrice());
        dto.setTotalPrice(item.getTotalPrice());
        return dto;
    }
}
