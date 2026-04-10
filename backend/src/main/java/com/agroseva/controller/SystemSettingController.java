package com.agroseva.controller;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.agroseva.dto.ApiResponse;
import com.agroseva.dto.SystemSettingRequest;
import com.agroseva.entity.SystemSetting;
import com.agroseva.repository.SystemSettingRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/settings")
public class SystemSettingController {

    @Autowired
    private SystemSettingRepository systemSettingRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SystemSetting>>> getSettings() {
        List<SystemSetting> settings = systemSettingRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success("System settings retrieved", settings));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<List<SystemSetting>>> upsertSettings(
            @Valid @RequestBody List<SystemSettingRequest> requestBody) {
        try {
            List<SystemSetting> saved = new ArrayList<>();
            for (SystemSettingRequest req : requestBody) {
                Optional<SystemSetting> existing = systemSettingRepository.findBySettingKey(req.getKey().trim());
                SystemSetting setting = existing.orElseGet(SystemSetting::new);
                setting.setSettingKey(req.getKey().trim());
                setting.setSettingValue(req.getValue().trim());
                setting.setUpdatedAt(LocalDateTime.now());
                saved.add(systemSettingRepository.save(setting));
            }
            return ResponseEntity.ok(ApiResponse.success("System settings updated", saved));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Could not update settings"));
        }
    }
}
