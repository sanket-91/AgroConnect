package com.agroseva.config;

import com.agroseva.entity.District;
import com.agroseva.entity.Product;
import com.agroseva.entity.Shop;
import com.agroseva.entity.State;
import com.agroseva.entity.Taluka;
import com.agroseva.entity.User;
import com.agroseva.entity.UserRole;
import com.agroseva.entity.Village;
import com.agroseva.repository.DistrictRepository;
import com.agroseva.repository.ProductRepository;
import com.agroseva.repository.ShopRepository;
import com.agroseva.repository.StateRepository;
import com.agroseva.repository.TalukaRepository;
import com.agroseva.repository.UserRepository;
import com.agroseva.repository.VillageRepository;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DatabaseBootstrapRunner implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(DatabaseBootstrapRunner.class);
    private static final int MIN_SHOPS_PER_VILLAGE = 15;
    private static final int SAMPLE_PRODUCTS_PER_SHOP = 4;
    private static final String ADMIN_EMAIL = "admin@gmail.com";
    private static final String ADMIN_PASSWORD = "123";
    private static final String[] SHOP_PREFIXES = {
        "Agro Mart", "Krishi Seva", "Green Inputs", "FarmCare Hub", "Seed Point",
        "Harvest House", "Rural Supply", "Crop Support", "Kisan Depot", "Agri Needs",
        "Soil & Seed", "Field Fresh Inputs", "Village Agro", "GrowWell Store", "Farmer First"
    };
    private static final String[] SHOP_CATEGORIES = {
        "Seeds", "Fertilizers", "Pesticides", "Tools", "Irrigation"
    };

    private final StateRepository stateRepository;
    private final DistrictRepository districtRepository;
    private final TalukaRepository talukaRepository;
    private final VillageRepository villageRepository;
    private final UserRepository userRepository;
    private final ShopRepository shopRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseBootstrapRunner(
            StateRepository stateRepository,
            DistrictRepository districtRepository,
            TalukaRepository talukaRepository,
            VillageRepository villageRepository,
            UserRepository userRepository,
            ShopRepository shopRepository,
            ProductRepository productRepository,
            PasswordEncoder passwordEncoder) {
        this.stateRepository = stateRepository;
        this.districtRepository = districtRepository;
        this.talukaRepository = talukaRepository;
        this.villageRepository = villageRepository;
        this.userRepository = userRepository;
        this.shopRepository = shopRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedLocationHierarchyIfEmpty();
        ensureSingleAdmin();
        seedMinimumVillageShops();
        seedSampleProducts();
        logSummary();
    }

    private void seedLocationHierarchyIfEmpty() {
        if (stateRepository.count() > 0) {
            logger.info("Location hierarchy already present, skipping bootstrap seed");
            return;
        }

        Map<String, List<String>> hierarchy = indiaHierarchy();
        for (Map.Entry<String, List<String>> stateEntry : hierarchy.entrySet()) {
            State state = findOrCreateState(stateEntry.getKey());
            for (String districtName : stateEntry.getValue()) {
                District district = findOrCreateDistrict(districtName, state);

                Taluka sadar = findOrCreateTaluka(districtName + " Sadar", district);
                Taluka rural = findOrCreateTaluka(districtName + " Rural", district);

                findOrCreateVillage(districtName + " Sadar Village A", sadar);
                findOrCreateVillage(districtName + " Sadar Village B", sadar);
                findOrCreateVillage(districtName + " Rural Village A", rural);
                findOrCreateVillage(districtName + " Rural Village B", rural);
            }
        }
        logger.info("Seeded location hierarchy: {} states", hierarchy.size());
    }

    private void ensureSingleAdmin() {
        String normalizedEmail = ADMIN_EMAIL.toLowerCase();

        User admin = userRepository.findByEmail(normalizedEmail)
                .orElseGet(() -> {
                    User user = new User();
                    user.setCreatedAt(LocalDateTime.now());
                    return user;
                });

        admin.setName("Platform Admin");
        admin.setEmail(normalizedEmail);
        admin.setPassword(passwordEncoder.encode(ADMIN_PASSWORD));
        admin.setPhone("9999999999");
        admin.setDistrict("System");
        admin.setTaluka("System");
        admin.setVillage("System");
        admin.setRole(UserRole.ADMIN);
        admin.setVerified(true);
        admin.setActive(true);
        admin.setUpdatedAt(LocalDateTime.now());
        userRepository.save(admin);

        List<User> extraAdmins = userRepository.findAll().stream()
                .filter(user -> user.getRole() == UserRole.ADMIN)
                .filter(user -> !normalizedEmail.equalsIgnoreCase(user.getEmail()))
                .toList();

        for (User extraAdmin : extraAdmins) {
            extraAdmin.setRole(UserRole.FARMER);
            extraAdmin.setUpdatedAt(LocalDateTime.now());
            userRepository.save(extraAdmin);
        }

        logger.info("Ensured fixed admin account {} and demoted {} extra admin account(s)", normalizedEmail, extraAdmins.size());
    }

    private void seedMinimumVillageShops() {
        List<Village> villages = villageRepository.findAll();
        int created = 0;

        for (Village village : villages) {
            String villageName = village.getName();
            String talukaName = village.getTaluka().getName();
            String districtName = village.getTaluka().getDistrict().getName();

            long existing = shopRepository.countByDistrictIgnoreCaseAndTalukaIgnoreCaseAndVillageIgnoreCase(
                    districtName, talukaName, villageName);

            if (existing >= MIN_SHOPS_PER_VILLAGE) {
                continue;
            }

            User owner = findOrCreateSampleShopkeeper(districtName, talukaName, villageName);
            for (int index = (int) existing; index < MIN_SHOPS_PER_VILLAGE; index++) {
                Shop shop = createSampleShop(owner, districtName, talukaName, villageName, index);
                shopRepository.save(shop);
                created++;
            }
        }

        logger.info("Seeded {} sample shops to guarantee at least {} shops per village", created, MIN_SHOPS_PER_VILLAGE);
    }

    private void seedSampleProducts() {
        List<Shop> shops = shopRepository.findAll();
        int created = 0;

        for (Shop shop : shops) {
            if (shop.getOwner() == null || shop.getOwner().getEmail() == null) {
                continue;
            }
            if (!shop.getOwner().getEmail().startsWith("sample.shopkeeper.")) {
                continue;
            }

            long existing = productRepository.countByShopId(shop.getId());
            for (int index = (int) existing; index < SAMPLE_PRODUCTS_PER_SHOP; index++) {
                productRepository.save(createSampleProduct(shop, index));
                created++;
            }
        }

        logger.info("Seeded {} sample products for generated shops", created);
    }

    private Shop createSampleShop(User owner, String district, String taluka, String village, int index) {
        Shop shop = new Shop();
        String prefix = SHOP_PREFIXES[index % SHOP_PREFIXES.length];
        String category = SHOP_CATEGORIES[index % SHOP_CATEGORIES.length];
        String shortVillage = village.replace(" Village ", " ").replace("  ", " ").trim();

        shop.setOwner(owner);
        shop.setName(shortVillage + " " + prefix);
        shop.setDescription("Sample " + category.toLowerCase() + " shop serving farmers in " + village + ".");
        shop.setAddress("Main Road, " + village + ", " + taluka + ", " + district);
        shop.setLocation("Main Road, " + village);
        shop.setPhone(generatePhoneNumber(district, taluka, village, index));
        shop.setEmail(owner.getEmail());
        shop.setDistrict(district);
        shop.setTaluka(taluka);
        shop.setVillage(village);
        shop.setCategory(category);
        shop.setRating(3.8 + ((index % 7) * 0.15));
        shop.setReviewCount(18 + (index * 3));
        shop.setVerified(true);
        shop.setActive(true);
        shop.setCreatedAt(LocalDateTime.now());
        shop.setUpdatedAt(LocalDateTime.now());
        return shop;
    }

    private Product createSampleProduct(Shop shop, int index) {
        Product product = new Product();
        String[] names = {"Hybrid Seeds", "Organic Fertilizer", "Crop Protection Spray", "Irrigation Kit"};
        String[] categories = {"Seeds", "Fertilizers", "Pesticides", "Tools"};
        String[] units = {"kg", "bag", "litre", "set"};
        double[] prices = {950, 780, 640, 1450};

        product.setShop(shop);
        product.setName(names[index % names.length]);
        product.setCategory(categories[index % categories.length]);
        product.setDescription("Sample product for " + shop.getName());
        product.setUnit(units[index % units.length]);
        product.setPrice(prices[index % prices.length] + (shop.getId() % 5) * 20);
        product.setOriginalPrice(product.getPrice() + 80);
        product.setQuantity(20 + (index * 5));
        product.setActive(true);
        product.setCreatedAt(LocalDateTime.now());
        product.setUpdatedAt(LocalDateTime.now());
        return product;
    }

    private User findOrCreateSampleShopkeeper(String district, String taluka, String village) {
        String districtSlug = slugify(district);
        String email = "sample.shopkeeper." + districtSlug + "@agroseva.com";
        return userRepository.findByEmail(email)
                .orElseGet(() -> {
                    User user = new User();
                    user.setName(district + " Sample Shopkeeper");
                    user.setEmail(email);
                    user.setPassword(passwordEncoder.encode("password123"));
                    user.setPhone(generatePhoneNumber(district, taluka, village, 99));
                    user.setDistrict(district);
                    user.setTaluka(taluka);
                    user.setVillage(village);
                    user.setRole(UserRole.SHOPKEEPER);
                    user.setVerified(true);
                    user.setActive(true);
                    user.setCreatedAt(LocalDateTime.now());
                    user.setUpdatedAt(LocalDateTime.now());
                    return userRepository.save(user);
                });
    }

    private String generatePhoneNumber(String district, String taluka, String village, int index) {
        int seed = Math.abs((district + "|" + taluka + "|" + village + "|" + index).hashCode());
        return String.format("9%09d", seed % 1_000_000_000);
    }

    private String slugify(String value) {
        return value.toLowerCase()
                .replaceAll("[^a-z0-9]+", ".")
                .replaceAll("^\\.+|\\.+$", "");
    }

    private State findOrCreateState(String stateName) {
        return stateRepository.findByNameIgnoreCase(stateName)
                .orElseGet(() -> {
                    State state = new State();
                    state.setName(stateName);
                    return stateRepository.save(state);
                });
    }

    private District findOrCreateDistrict(String districtName, State state) {
        return districtRepository.findByNameIgnoreCaseAndState_NameIgnoreCase(districtName, state.getName())
                .orElseGet(() -> {
                    District district = new District();
                    district.setName(districtName);
                    district.setState(state);
                    return districtRepository.save(district);
                });
    }

    private Taluka findOrCreateTaluka(String talukaName, District district) {
        return talukaRepository.findByNameIgnoreCaseAndDistrict_NameIgnoreCase(talukaName, district.getName())
                .orElseGet(() -> {
                    Taluka taluka = new Taluka();
                    taluka.setName(talukaName);
                    taluka.setDistrict(district);
                    return talukaRepository.save(taluka);
                });
    }

    private Village findOrCreateVillage(String villageName, Taluka taluka) {
        return villageRepository.findByNameIgnoreCaseAndTaluka_NameIgnoreCase(villageName, taluka.getName())
                .orElseGet(() -> {
                    Village village = new Village();
                    village.setName(villageName);
                    village.setTaluka(taluka);
                    return villageRepository.save(village);
                });
    }

    private void logSummary() {
        logger.info(
                "Bootstrap summary: states={}, districts={}, talukas={}, villages={}, users={}, shops={}, products={}",
                stateRepository.count(),
                districtRepository.count(),
                talukaRepository.count(),
                villageRepository.count(),
                userRepository.count(),
                shopRepository.count(),
                productRepository.count());
    }

    private Map<String, List<String>> indiaHierarchy() {
        Map<String, List<String>> map = new LinkedHashMap<>();

        map.put("Maharashtra", List.of(
                "Ahmednagar", "Amravati", "Aurangabad", "Jalgaon", "Kolhapur",
                "Nagpur", "Nashik", "Pune", "Satara", "Solapur"));

        map.put("Gujarat", List.of(
                "Ahmedabad", "Bhavnagar", "Gandhinagar", "Jamnagar", "Junagadh",
                "Kutch", "Mehsana", "Rajkot", "Surat", "Vadodara"));

        map.put("Karnataka", List.of(
                "Ballari", "Belagavi", "Bengaluru Urban", "Dakshina Kannada", "Dharwad",
                "Kalaburagi", "Mysuru", "Shivamogga", "Tumakuru", "Udupi"));

        map.put("Tamil Nadu", List.of(
                "Chennai", "Coimbatore", "Erode", "Madurai", "Salem",
                "Thanjavur", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Vellore"));

        map.put("Uttar Pradesh", List.of(
                "Agra", "Bareilly", "Gautam Buddha Nagar", "Ghaziabad", "Gorakhpur",
                "Kanpur Nagar", "Lucknow", "Meerut", "Prayagraj", "Varanasi"));

        map.put("Rajasthan", List.of(
                "Ajmer", "Alwar", "Bharatpur", "Bikaner", "Jaipur",
                "Jodhpur", "Kota", "Pali", "Sikar", "Udaipur"));

        map.put("Madhya Pradesh", List.of(
                "Bhopal", "Dewas", "Gwalior", "Indore", "Jabalpur",
                "Ratlam", "Rewa", "Sagar", "Satna", "Ujjain"));

        map.put("Telangana", List.of(
                "Adilabad", "Hyderabad", "Karimnagar", "Khammam", "Mahabubnagar",
                "Medchal Malkajgiri", "Nalgonda", "Nizamabad", "Rangareddy", "Warangal"));

        map.put("West Bengal", List.of(
                "Darjeeling", "Hooghly", "Howrah", "Kolkata", "Murshidabad",
                "Nadia", "North 24 Parganas", "Paschim Medinipur", "Purba Bardhaman", "South 24 Parganas"));

        map.put("Bihar", List.of(
                "Bhagalpur", "Darbhanga", "Gaya", "Muzaffarpur", "Nalanda",
                "Patna", "Purnia", "Rohtas", "Samastipur", "Siwan"));

        map.put("Andhra Pradesh", List.of(
                "Anantapur", "Chittoor", "East Godavari", "Guntur", "Krishna",
                "Kurnool", "Nellore", "Prakasam", "Visakhapatnam", "West Godavari"));

        return map;
    }
}
