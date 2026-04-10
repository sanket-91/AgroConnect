package com.agroseva.controller;

import com.agroseva.dto.ApiResponse;
import com.agroseva.dto.PageResponse;
import com.agroseva.entity.Product;
import com.agroseva.entity.Shop;
import com.agroseva.entity.User;
import com.agroseva.entity.UserRole;
import com.agroseva.repository.ProductRepository;
import com.agroseva.repository.ShopRepository;
import com.agroseva.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/products")
public class ProductController {

    private final ProductRepository productRepository;
    private final ShopRepository shopRepository;
    private final UserRepository userRepository;

    public ProductController(
            ProductRepository productRepository,
            ShopRepository shopRepository,
            UserRepository userRepository) {
        this.productRepository = productRepository;
        this.shopRepository = shopRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<?>> getAllProducts(
            @RequestParam(required = false) Long shopkeeperId,
            @RequestParam(required = false) Long shopId,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @RequestParam(required = false) String query,
            @RequestParam(required = false, defaultValue = "createdAt") String sortBy,
            @RequestParam(required = false, defaultValue = "desc") String direction,
            HttpServletRequest request) {
        if (shopkeeperId != null) {
            User currentUser = requireCurrentUser(request);
            if (currentUser.getRole() == UserRole.SHOPKEEPER && !shopkeeperId.equals(currentUser.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "You can only view your own products"));
            }
        }

        if (page != null || size != null) {
            Pageable pageable = buildPageable(page, size, sortBy, direction, "createdAt");
            Page<Product> productsPage = productRepository.searchProducts(
                    shopkeeperId,
                    shopId,
                    safeTrim(query),
                    pageable);
            return ResponseEntity.ok(ApiResponse.success("Products retrieved successfully", PageResponse.from(productsPage)));
        }

        List<Product> products = productRepository.searchProducts(
                shopkeeperId,
                shopId,
                safeTrim(query),
                Pageable.unpaged(Sort.by(Sort.Direction.DESC, "createdAt")))
                .getContent();
        return ResponseEntity.ok(ApiResponse.success("Products retrieved successfully", products));
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Product>> getProductById(@PathVariable Long id) {
        Optional<Product> product = productRepository.findById(id);
        if (product.isPresent()) {
            return ResponseEntity.ok(ApiResponse.success("Product retrieved successfully", product.get()));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Product not found"));
    }

    @GetMapping("/shop/{shopId}")
    public ResponseEntity<ApiResponse<List<Product>>> getProductsByShop(@PathVariable Long shopId) {
        List<Product> products = productRepository.findByShopIdAndActiveTrue(shopId);
        return ResponseEntity.ok(ApiResponse.success("Products retrieved successfully", products));
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<ApiResponse<List<Product>>> getProductsByCategory(@PathVariable String category) {
        List<Product> products = productRepository.findByCategory(category);
        return ResponseEntity.ok(ApiResponse.success("Products retrieved successfully", products));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<Product>>> searchProducts(@RequestParam String query) {
        List<Product> products = productRepository.findByNameContainingIgnoreCase(query);
        return ResponseEntity.ok(ApiResponse.success("Products retrieved successfully", products));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Product>> createProduct(
            @RequestBody Product product,
            HttpServletRequest request) {
        User currentUser = requireCurrentUser(request);
        if (currentUser.getRole() == UserRole.FARMER) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "Farmers cannot create products"));
        }

        if (product.getShop() == null || product.getShop().getId() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Shop is required"));
        }

        Shop shop = shopRepository.findById(product.getShop().getId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid shopId"));
        ensureShopAccess(currentUser, shop);

        product.setShop(shop);
        product.setName(requireNotBlank(product.getName(), "Product name is required"));
        product.setCategory(requireNotBlank(product.getCategory(), "Product category is required"));
        product.setUnit(requireNotBlank(product.getUnit(), "Product unit is required"));
        if (product.getDescription() != null) {
            product.setDescription(product.getDescription().trim());
        }
        if (product.getPrice() == null || product.getPrice() < 0) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Product price must be valid"));
        }
        if (product.getQuantity() == null) {
            product.setQuantity(0);
        }
        if (product.getActive() == null) {
            product.setActive(true);
        }
        product.setUpdatedAt(LocalDateTime.now());

        Product savedProduct = productRepository.save(product);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Product created successfully", savedProduct, true));
    }

    @PutMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Product>> updateProduct(
            @PathVariable Long id,
            @RequestBody Product productDetails,
            HttpServletRequest request) {
        Optional<Product> product = productRepository.findById(id);
        if (product.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Product not found"));
        }

        User currentUser = requireCurrentUser(request);
        Product existingProduct = product.get();
        ensureShopAccess(currentUser, existingProduct.getShop());

        if (productDetails.getShop() != null && productDetails.getShop().getId() != null) {
            Shop shop = shopRepository.findById(productDetails.getShop().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Invalid shopId"));
            ensureShopAccess(currentUser, shop);
            existingProduct.setShop(shop);
        }
        if (productDetails.getName() != null) {
            existingProduct.setName(productDetails.getName().trim());
        }
        if (productDetails.getCategory() != null) {
            existingProduct.setCategory(productDetails.getCategory().trim());
        }
        if (productDetails.getUnit() != null) {
            existingProduct.setUnit(productDetails.getUnit().trim());
        }
        if (productDetails.getDescription() != null) {
            existingProduct.setDescription(productDetails.getDescription().trim());
        }
        if (productDetails.getPrice() != null) {
            existingProduct.setPrice(productDetails.getPrice());
        }
        if (productDetails.getOriginalPrice() != null) {
            existingProduct.setOriginalPrice(productDetails.getOriginalPrice());
        }
        if (productDetails.getQuantity() != null) {
            existingProduct.setQuantity(productDetails.getQuantity());
        }
        if (productDetails.getPriceStatus() != null) {
            existingProduct.setPriceStatus(productDetails.getPriceStatus());
        }
        if (productDetails.getActive() != null) {
            existingProduct.setActive(productDetails.getActive());
        }
        existingProduct.setUpdatedAt(LocalDateTime.now());

        Product updatedProduct = productRepository.save(existingProduct);
        return ResponseEntity.ok(ApiResponse.success("Product updated successfully", updatedProduct));
    }

    @DeleteMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable Long id, HttpServletRequest request) {
        Optional<Product> product = productRepository.findById(id);
        if (product.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Product not found"));
        }

        User currentUser = requireCurrentUser(request);
        ensureShopAccess(currentUser, product.get().getShop());
        productRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Product deleted successfully", null));
    }

    private void ensureShopAccess(User currentUser, Shop shop) {
        if (currentUser.getRole() == UserRole.ADMIN) {
            return;
        }
        if (currentUser.getRole() != UserRole.SHOPKEEPER || shop.getOwner() == null || !currentUser.getId().equals(shop.getOwner().getId())) {
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.FORBIDDEN, "You can only manage your own products");
        }
    }

    private User requireCurrentUser(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) {
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        Object userIdObj = session.getAttribute("userId");
        if (!(userIdObj instanceof Long userId)) {
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return userRepository.findById(userId)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required"));
    }

    private String requireNotBlank(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(message);
        }
        return value.trim();
    }

    private Pageable buildPageable(Integer page, Integer size, String sortBy, String direction, String defaultSortField) {
        int safePage = page == null || page < 0 ? 0 : page;
        int safeSize = size == null || size <= 0 ? 20 : Math.min(size, 100);
        return PageRequest.of(safePage, safeSize, buildSort(sortBy, direction, defaultSortField));
    }

    private Sort buildSort(String sortBy, String direction, String defaultSortField) {
        String normalizedSortBy = safeTrim(sortBy);
        if (normalizedSortBy == null || normalizedSortBy.isBlank()) {
            normalizedSortBy = defaultSortField;
        }

        String sortField = switch (normalizedSortBy) {
            case "name" -> "name";
            case "price" -> "price";
            case "createdAt" -> "createdAt";
            case "updatedAt" -> "updatedAt";
            default -> defaultSortField;
        };

        Sort.Direction sortDirection = "asc".equalsIgnoreCase(direction) ? Sort.Direction.ASC : Sort.Direction.DESC;
        return Sort.by(sortDirection, sortField);
    }

    private String safeTrim(String value) {
        return value == null ? null : value.trim();
    }
}
