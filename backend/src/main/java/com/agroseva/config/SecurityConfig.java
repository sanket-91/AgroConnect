package com.agroseva.config;

import java.util.Arrays;
import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.agroseva.dto.ApiResponse;
import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    /**
     * Bean for password encoding using BCrypt BCrypt is a strong hashing
     * algorithm that makes passwords secure by applying salt and multiple
     * iterations
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        // Use strength 10 for faster login/register response while keeping strong hashing.
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of(
                "http://localhost:*",
                "http://127.0.0.1:*",
                "null"
        ));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setExposedHeaders(Arrays.asList("Set-Cookie", "Authorization"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        ObjectMapper objectMapper = new ObjectMapper();

        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .httpBasic(basic -> basic.disable())
                .headers(headers -> headers
                .cacheControl(cache -> {
                })
                )
                .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                .sessionFixation(fixation -> fixation.migrateSession())
                )
                .securityContext(context -> context.requireExplicitSave(false))
                .exceptionHandling(ex -> ex
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    objectMapper.writeValue(response.getWriter(),
                            ApiResponse.error(HttpServletResponse.SC_UNAUTHORIZED, "Authentication required"));
                })
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    objectMapper.writeValue(response.getWriter(),
                            ApiResponse.error(HttpServletResponse.SC_FORBIDDEN, "Access denied"));
                })
                )
                .authorizeHttpRequests(authz -> authz
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/auth/register").permitAll()
                .requestMatchers(HttpMethod.POST, "/auth/login").permitAll()
                .requestMatchers(HttpMethod.POST, "/auth/forgot-password").permitAll()
                .requestMatchers(HttpMethod.POST, "/auth/reset-password").permitAll()
                .requestMatchers(HttpMethod.POST, "/auth/change-password").authenticated()
                .requestMatchers(HttpMethod.GET, "/auth/me").authenticated()
                .requestMatchers(HttpMethod.PUT, "/auth/me").authenticated()
                .requestMatchers(HttpMethod.POST, "/auth/logout").authenticated()
                // Admin endpoints
                .requestMatchers(HttpMethod.GET, "/reports/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/auth").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/auth/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/auth/{id:\\d+}").hasRole("ADMIN")
                .requestMatchers("/settings/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/shops/manual/*/verify").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/orders").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/orders/**").hasRole("ADMIN")
                // Shop GET endpoints - available to authenticated users
                .requestMatchers(HttpMethod.GET, "/shops/manual/**").authenticated()
                .requestMatchers(HttpMethod.POST, "/shops/manual").hasAnyRole("ADMIN", "SHOPKEEPER")
                .requestMatchers(HttpMethod.PUT, "/shops/manual/{id:\\d+}").hasAnyRole("ADMIN", "SHOPKEEPER")
                .requestMatchers(HttpMethod.DELETE, "/shops/manual/**").hasAnyRole("ADMIN", "SHOPKEEPER")
                // Product GET endpoints - available to authenticated users
                .requestMatchers(HttpMethod.GET, "/products").authenticated()
                .requestMatchers(HttpMethod.POST, "/products").hasAnyRole("ADMIN", "SHOPKEEPER")
                .requestMatchers(HttpMethod.PUT, "/products/{id:\\d+}").hasAnyRole("ADMIN", "SHOPKEEPER")
                .requestMatchers(HttpMethod.DELETE, "/products/**").hasAnyRole("ADMIN", "SHOPKEEPER")
                // Review endpoints
                .requestMatchers(HttpMethod.GET, "/reviews/**").authenticated()
                .requestMatchers(HttpMethod.POST, "/reviews").hasAnyRole("FARMER", "USER")
                // Feedback endpoints
                .requestMatchers(HttpMethod.POST, "/feedbacks").permitAll()
                .requestMatchers(HttpMethod.GET, "/feedbacks/email/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/feedbacks/district/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/feedbacks").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/feedbacks/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/feedbacks/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/feedbacks/**").hasRole("ADMIN")
                // Location endpoints - available to all
                .requestMatchers(HttpMethod.GET, "/locations/**").permitAll()
                // Cart endpoints - authenticated users only
                .requestMatchers("/cart/**").authenticated()
                // Order endpoints
                .requestMatchers(HttpMethod.GET, "/orders/**").authenticated()
                .requestMatchers(HttpMethod.POST, "/orders").authenticated()
                .requestMatchers(HttpMethod.PUT, "/orders/**").hasAnyRole("ADMIN", "SHOPKEEPER")
                // Notification endpoints - authenticated users only
                .requestMatchers("/notifications/**").authenticated()
                .anyRequest().authenticated()
                );
        return http.build();
    }
}
