package com.agroseva.controller;

import com.agroseva.dto.ApiResponse;
import com.agroseva.dto.ShopVerificationRequest;
import com.agroseva.entity.Shop;
import com.agroseva.entity.User;
import com.agroseva.entity.UserRole;
import com.agroseva.entity.Village;
import com.agroseva.repository.DistrictRepository;
import com.agroseva.repository.ShopRepository;
import com.agroseva.repository.TalukaRepository;
import com.agroseva.repository.UserRepository;
import com.agroseva.repository.VillageRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import com.agroseva.dto.PageResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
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
@RequestMapping({"/shops", "/shops/manual"})
@Validated
public class ShopController {

    private final ShopRepository shopRepository;
    private final UserRepository userRepository;
    private final DistrictRepository districtRepository;
    private final TalukaRepository talukaRepository;
    private final VillageRepository villageRepository;

    public ShopController(
            ShopRepository shopRepository,
            UserRepository userRepository,
            DistrictRepository districtRepository,
            TalukaRepository talukaRepository,
            VillageRepository villageRepository) {
        this.shopRepository = shopRepository;
        this.userRepository = userRepository;
        this.districtRepository = districtRepository;
        this.talukaRepository = talukaRepository;
        this.villageRepository = villageRepository;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<?>> getAllShops(
            @RequestParam(required = false) Long ownerId,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String taluka,
            @RequestParam(required = false) String village,
            @RequestParam(required = false) Boolean verified,
            @RequestParam(required = false, defaultValue = "createdAt") String sortBy,
            @RequestParam(required = false, defaultValue = "desc") String direction,
            HttpServletRequest request) {
        User currentUser = requireCurrentUser(request);
        if (ownerId != null && currentUser.getRole() == UserRole.SHOPKEEPER && !ownerId.equals(currentUser.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "You can only view your own shops"));
        }

        if (page != null || size != null) {
            Pageable pageable = buildPageable(page, size, sortBy, direction, "createdAt");
            Page<Shop> shopsPage = shopRepository.searchShops(
                    ownerId,
                    safeTrim(query),
                    safeTrim(district),
                    safeTrim(taluka),
                    safeTrim(village),
                    verified,
                    pageable);
            return ResponseEntity.ok(ApiResponse.success("Shops retrieved successfully", PageResponse.from(shopsPage)));
        }

        List<Shop> shops = ownerId == null
                ? shopRepository.searchShops(
                        null,
                        safeTrim(query),
                        safeTrim(district),
                        safeTrim(taluka),
                        safeTrim(village),
                        verified,
                        Pageable.unpaged(Sort.by(Sort.Direction.DESC, "createdAt"))).getContent()
                : shopRepository.findByOwnerIdOrderByCreatedAtDesc(ownerId);
        return ResponseEntity.ok(ApiResponse.success("Shops retrieved successfully", shops));
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Shop>> getShopById(@PathVariable Long id) {
        Shop shop = shopRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Shop not found"));
        return ResponseEntity.ok(ApiResponse.success("Shop retrieved successfully", shop));
    }

    @GetMapping("/nearby")
    public ResponseEntity<ApiResponse<List<Shop>>> getNearbyShops(
            @RequestParam Double lat,
            @RequestParam Double lng,
            @RequestParam(required = false, defaultValue = "15") Double radiusKm) {
        if (lat == null || lng == null) {
            throw new IllegalArgumentException("lat and lng are required");
        }
        if (radiusKm == null || radiusKm <= 0) {
            throw new IllegalArgumentException("radiusKm must be greater than 0");
        }

        List<Shop> shops = shopRepository.findAll().stream()
                .filter(shop -> shop.getLatitude() != null && shop.getLongitude() != null)
                .filter(shop -> distanceKm(lat, lng, shop.getLatitude(), shop.getLongitude()) <= radiusKm)
                .sorted(Comparator.comparingDouble(
                        shop -> distanceKm(lat, lng, shop.getLatitude(), shop.getLongitude())))
                .toList();
        return ResponseEntity.ok(ApiResponse.success("Nearby shops retrieved successfully", shops));
    }

    @GetMapping("/district/{district}")
    public ResponseEntity<ApiResponse<List<Shop>>> getShopsByDistrict(
            @PathVariable @NotBlank(message = "district is required") String district) {
        List<Shop> shops = shopRepository.findByDistrictIgnoreCase(district.trim());
        return ResponseEntity.ok(ApiResponse.success("Shops retrieved successfully", shops));
    }

    @GetMapping("/taluka/{taluka}")
    public ResponseEntity<ApiResponse<List<Shop>>> getShopsByTaluka(
            @PathVariable @NotBlank(message = "taluka is required") String taluka) {
        List<Shop> shops = shopRepository.findByTalukaIgnoreCase(taluka.trim());
        return ResponseEntity.ok(ApiResponse.success("Shops retrieved successfully", shops));
    }

    @GetMapping("/village/{village}")
    public ResponseEntity<ApiResponse<List<Shop>>> getShopsByVillage(
            @PathVariable @NotBlank(message = "village is required") String village) {
        List<Shop> shops = shopRepository.findByVillageIgnoreCase(village.trim());
        return ResponseEntity.ok(ApiResponse.success("Shops retrieved successfully", shops));
    }

    @GetMapping("/district/{district}/taluka/{taluka}")
    public ResponseEntity<ApiResponse<List<Shop>>> getShopsByDistrictAndTaluka(
            @PathVariable @NotBlank(message = "district is required") String district,
            @PathVariable @NotBlank(message = "taluka is required") String taluka) {
        List<Shop> shops = shopRepository.findByDistrictIgnoreCaseAndTalukaIgnoreCase(district.trim(), taluka.trim());
        return ResponseEntity.ok(ApiResponse.success("Shops retrieved successfully", shops));
    }

    @GetMapping("/district/{district}/taluka/{taluka}/village/{village}")
    public ResponseEntity<ApiResponse<List<Shop>>> getShopsByDistrictTalukaVillage(
            @PathVariable @NotBlank(message = "district is required") String district,
            @PathVariable @NotBlank(message = "taluka is required") String taluka,
            @PathVariable @NotBlank(message = "village is required") String village) {
        List<Shop> shops = shopRepository.findByDistrictIgnoreCaseAndTalukaIgnoreCaseAndVillageIgnoreCase(
                district.trim(), taluka.trim(), village.trim());
        return ResponseEntity.ok(ApiResponse.success("Shops retrieved successfully", shops));
    }

    @GetMapping("/filter")
    public ResponseEntity<ApiResponse<List<Shop>>> filterShops(
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String taluka,
            @RequestParam(required = false) String village,
            @RequestParam(required = false) String category) {
        List<Shop> shops = shopRepository.filterShops(
                safeTrim(district), safeTrim(taluka), safeTrim(village), safeTrim(category));
        return ResponseEntity.ok(ApiResponse.success("Shops filtered successfully", shops));
    }

    @GetMapping("/best-price")
    public ResponseEntity<ApiResponse<?>> getBestPriceShops(
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String taluka,
            @RequestParam(required = false) String village,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        if (page != null || size != null) {
            Pageable pageable = PageRequest.of(
                    page == null || page < 0 ? 0 : page,
                    size == null || size <= 0 ? 20 : Math.min(size, 100));
            Page<Shop> shopsPage = shopRepository.findBestPriceShopsPage(
                    safeTrim(district), safeTrim(taluka), safeTrim(village), pageable);
            return ResponseEntity.ok(ApiResponse.success("Best price shops retrieved successfully", PageResponse.from(shopsPage)));
        }

        List<Shop> shops = shopRepository.findBestPriceShops(
                safeTrim(district), safeTrim(taluka), safeTrim(village));
        return ResponseEntity.ok(ApiResponse.success("Best price shops retrieved successfully", shops));
    }

    @GetMapping("/verified")
    public ResponseEntity<ApiResponse<List<Shop>>> getVerifiedShops() {
        return ResponseEntity.ok(ApiResponse.success("Verified shops retrieved successfully", shopRepository.findByVerifiedTrue()));
    }

    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<List<Shop>>> getPendingVerificationShops() {
        return ResponseEntity.ok(ApiResponse.success(
                "Pending verification shops retrieved successfully",
                shopRepository.findByVerifiedFalse()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Shop>> createShop(
            @Valid @RequestBody Shop shop,
            HttpServletRequest request) {
        User currentUser = requireCurrentUser(request);
        if (currentUser.getRole() == UserRole.FARMER) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(), "Farmers cannot create shops"));
        }

        User owner = resolveOwnerForWrite(currentUser, shop.getOwner() == null ? null : shop.getOwner().getId());
        shop.setOwner(owner);

        shop.setName(requireNotBlank(shop.getName(), "Shop name is required"));
        shop.setLocation(requireNotBlank(shop.getLocation(), "Shop location is required"));
        shop.setPhone(requireNotBlank(shop.getPhone(), "Shop phone is required"));

        if (shop.getDistrict() == null || shop.getDistrict().isBlank()) {
            shop.setDistrict(owner.getDistrict());
        }
        shop.setDistrict(requireNotBlank(shop.getDistrict(), "Shop district is required"));
        if (shop.getTaluka() == null || shop.getTaluka().isBlank()) {
            shop.setTaluka(owner.getTaluka());
        }
        if (shop.getVillage() == null || shop.getVillage().isBlank()) {
            shop.setVillage(owner.getVillage());
        }
        if (shop.getAddress() == null || shop.getAddress().isBlank()) {
            shop.setAddress(shop.getLocation());
        }

        normalizeAndValidateLocation(shop);
        if (shop.getRating() == null) {
            shop.setRating(0.0);
        }
        if (shop.getVerified() == null) {
            shop.setVerified(currentUser.getRole() == UserRole.ADMIN);
        }
        if (shop.getActive() == null) {
            shop.setActive(true);
        }
        if (shop.getEmail() == null || shop.getEmail().isBlank()) {
            shop.setEmail(owner.getEmail());
        }
        shop.setUpdatedAt(LocalDateTime.now());

        Shop savedShop = shopRepository.save(shop);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Shop created successfully", savedShop, true));
    }

    @PutMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Shop>> updateShop(
            @PathVariable Long id,
            @Valid @RequestBody Shop shopDetails,
            HttpServletRequest request) {
        User currentUser = requireCurrentUser(request);
        Shop existingShop = shopRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Shop not found"));
        ensureShopAccess(currentUser, existingShop);

        if (shopDetails.getOwner() != null && shopDetails.getOwner().getId() != null && currentUser.getRole() == UserRole.ADMIN) {
            User owner = userRepository.findById(shopDetails.getOwner().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Invalid ownerId"));
            existingShop.setOwner(owner);
        }
        if (shopDetails.getName() != null) {
            existingShop.setName(shopDetails.getName().trim());
        }
        if (shopDetails.getLocation() != null) {
            existingShop.setLocation(shopDetails.getLocation().trim());
        }
        if (shopDetails.getAddress() != null) {
            existingShop.setAddress(shopDetails.getAddress().trim());
        }
        if (shopDetails.getPhone() != null) {
            existingShop.setPhone(shopDetails.getPhone().trim());
        }
        if (shopDetails.getDescription() != null) {
            existingShop.setDescription(shopDetails.getDescription().trim());
        }
        if (shopDetails.getEmail() != null) {
            existingShop.setEmail(shopDetails.getEmail().trim());
        }
        if (shopDetails.getDistrict() != null) {
            existingShop.setDistrict(shopDetails.getDistrict().trim());
        }
        if (shopDetails.getTaluka() != null) {
            existingShop.setTaluka(shopDetails.getTaluka().trim());
        }
        if (shopDetails.getVillage() != null) {
            existingShop.setVillage(shopDetails.getVillage().trim());
        }
        if (shopDetails.getLatitude() != null) {
            existingShop.setLatitude(shopDetails.getLatitude());
        }
        if (shopDetails.getLongitude() != null) {
            existingShop.setLongitude(shopDetails.getLongitude());
        }
        if (shopDetails.getCategory() != null) {
            existingShop.setCategory(shopDetails.getCategory().trim());
        }
        if (shopDetails.getRating() != null && currentUser.getRole() == UserRole.ADMIN) {
            existingShop.setRating(shopDetails.getRating());
        }
        if (shopDetails.getVerified() != null && currentUser.getRole() == UserRole.ADMIN) {
            existingShop.setVerified(shopDetails.getVerified());
        }
        if (shopDetails.getActive() != null) {
            existingShop.setActive(shopDetails.getActive());
        }

        normalizeAndValidateLocation(existingShop);
        existingShop.setUpdatedAt(LocalDateTime.now());

        Shop updatedShop = shopRepository.save(existingShop);
        return ResponseEntity.ok(ApiResponse.success("Shop updated successfully", updatedShop));
    }

    @PutMapping("/{id:\\d+}/verify")
    public ResponseEntity<ApiResponse<Shop>> verifyShop(
            @PathVariable Long id,
            @Valid @RequestBody ShopVerificationRequest requestBody) {
        Shop existingShop = shopRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Shop not found"));
        existingShop.setVerified(Boolean.TRUE.equals(requestBody.getVerified()));
        existingShop.setUpdatedAt(LocalDateTime.now());
        Shop updatedShop = shopRepository.save(existingShop);
        return ResponseEntity.ok(ApiResponse.success("Shop verification updated", updatedShop));
    }

    @DeleteMapping("/{id:\\d+}")
    public ResponseEntity<ApiResponse<Void>> deleteShop(@PathVariable Long id, HttpServletRequest request) {
        User currentUser = requireCurrentUser(request);
        Shop shop = shopRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Shop not found"));
        ensureShopAccess(currentUser, shop);
        shopRepository.delete(shop);
        return ResponseEntity.ok(ApiResponse.success("Shop deleted successfully", null));
    }

    private User resolveOwnerForWrite(User currentUser, Long requestedOwnerId) {
        if (currentUser.getRole() == UserRole.SHOPKEEPER) {
            return currentUser;
        }
        if (requestedOwnerId == null) {
            throw new IllegalArgumentException("Shop owner is required");
        }
        return userRepository.findById(requestedOwnerId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid ownerId"));
    }

    private void ensureShopAccess(User currentUser, Shop shop) {
        if (currentUser.getRole() == UserRole.ADMIN) {
            return;
        }
        if (currentUser.getRole() != UserRole.SHOPKEEPER || shop.getOwner() == null || !currentUser.getId().equals(shop.getOwner().getId())) {
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.FORBIDDEN, "You can only manage your own shops");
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

    private static String safeTrim(String value) {
        return value == null ? null : value.trim();
    }

    private static String requireNotBlank(String value, String message) {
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
            case "rating" -> "rating";
            case "createdAt" -> "createdAt";
            case "updatedAt" -> "updatedAt";
            default -> defaultSortField;
        };

        Sort.Direction sortDirection = "asc".equalsIgnoreCase(direction) ? Sort.Direction.ASC : Sort.Direction.DESC;
        return Sort.by(sortDirection, sortField);
    }

    private void normalizeAndValidateLocation(Shop shop) {
        String district = safeTrim(shop.getDistrict());
        if (district == null || district.isBlank()) {
            throw new IllegalArgumentException("Shop district is required");
        }
        final String districtInput = district;

        district = districtRepository.findByNameIgnoreCase(district)
                .map(d -> d.getName())
                .orElseThrow(() -> new IllegalArgumentException("Invalid district: " + districtInput));
        shop.setDistrict(district);

        String taluka = safeTrim(shop.getTaluka());
        if (taluka == null || taluka.isBlank()) {
            shop.setTaluka(null);
            shop.setVillage(null);
            return;
        }
        final String talukaInput = taluka;
        final String districtName = district;

        taluka = talukaRepository.findByNameIgnoreCaseAndDistrict_NameIgnoreCase(taluka, district)
                .map(t -> t.getName())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid taluka '" + talukaInput + "' for district '" + districtName + "'"));
        shop.setTaluka(taluka);

        String village = safeTrim(shop.getVillage());
        if (village == null || village.isBlank()) {
            shop.setVillage(null);
            return;
        }
        final String villageInput = village;
        final String talukaName = taluka;

        Village canonicalVillage = villageRepository
                .findByNameIgnoreCaseAndTaluka_NameIgnoreCaseAndTaluka_District_NameIgnoreCase(village, taluka, district)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid village '" + villageInput + "' for taluka '" + talukaName + "'"));
        shop.setVillage(canonicalVillage.getName());
    }

    private static double distanceKm(double lat1, double lon1, double lat2, double lon2) {
        final double earthRadiusKm = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return earthRadiusKm * c;
    }
}
