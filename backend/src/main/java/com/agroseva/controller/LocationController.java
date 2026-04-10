package com.agroseva.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.agroseva.dto.ApiResponse;
import com.agroseva.repository.DistrictRepository;
import com.agroseva.repository.StateRepository;
import com.agroseva.repository.TalukaRepository;
import com.agroseva.repository.VillageRepository;

import jakarta.validation.constraints.NotBlank;

@RestController
@RequestMapping("/locations")
@Validated
public class LocationController {

    private final StateRepository stateRepository;
    private final DistrictRepository districtRepository;
    private final TalukaRepository talukaRepository;
    private final VillageRepository villageRepository;

    public LocationController(
            StateRepository stateRepository,
            DistrictRepository districtRepository,
            TalukaRepository talukaRepository,
            VillageRepository villageRepository) {
        this.stateRepository = stateRepository;
        this.districtRepository = districtRepository;
        this.talukaRepository = talukaRepository;
        this.villageRepository = villageRepository;
    }

    @GetMapping("/states")
    public ResponseEntity<ApiResponse<List<String>>> getStates() {
        List<String> states = stateRepository.findStateNames();
        return ResponseEntity.ok(ApiResponse.success("States retrieved successfully", states));
    }

    @GetMapping("/districts")
    public ResponseEntity<ApiResponse<List<String>>> getDistricts(
            @RequestParam(required = false) String state) {
        List<String> districts;
        if (state == null || state.isBlank()) {
            districts = districtRepository.findDistrictNames();
        } else {
            String normalizedState = state.trim();
            if (!stateRepository.existsByNameIgnoreCase(normalizedState)) {
                return ResponseEntity.ok(ApiResponse.success(
                        "No districts found for state: " + normalizedState, List.of()));
            }
            districts = districtRepository.findDistrictNamesByState(normalizedState);
        }
        return ResponseEntity.ok(ApiResponse.success("Districts retrieved successfully", districts));
    }

    @GetMapping("/talukas")
    public ResponseEntity<ApiResponse<List<String>>> getTalukas(
            @RequestParam @NotBlank(message = "district is required") String district) {
        String normalizedDistrict = district.trim();
        if (!districtRepository.existsByNameIgnoreCase(normalizedDistrict)) {
            return ResponseEntity.ok(ApiResponse.success(
                    "No talukas found for district: " + normalizedDistrict, List.of()));
        }

        List<String> talukas = talukaRepository.findTalukaNamesByDistrict(normalizedDistrict);
        if (talukas == null || talukas.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.success(
                    "No talukas found for district: " + normalizedDistrict, List.of()));
        }
        return ResponseEntity.ok(ApiResponse.success("Talukas retrieved successfully", talukas));
    }

    @GetMapping("/villages")
    public ResponseEntity<ApiResponse<List<String>>> getVillages(
            @RequestParam @NotBlank(message = "taluka is required") String taluka,
            @RequestParam(required = false) String district) {
        String normalizedTaluka = taluka.trim();

        List<String> villages;
        if (district == null || district.isBlank()) {
            villages = villageRepository.findVillageNamesByTaluka(normalizedTaluka);
            if (villages == null || villages.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.success(
                        "No villages found for taluka: " + normalizedTaluka, List.of()));
            }
            return ResponseEntity.ok(ApiResponse.success("Villages retrieved successfully", villages));
        }

        String normalizedDistrict = district.trim();
        if (!districtRepository.existsByNameIgnoreCase(normalizedDistrict)) {
            return ResponseEntity.ok(ApiResponse.success(
                    "No villages found for district/taluka combination", List.of()));
        }

        boolean talukaExists = talukaRepository.existsByNameIgnoreCaseAndDistrict_NameIgnoreCase(
                normalizedTaluka, normalizedDistrict);
        if (!talukaExists) {
            return ResponseEntity.ok(ApiResponse.success(
                    "No villages found for district/taluka combination", List.of()));
        }

        villages = villageRepository.findVillageNamesByDistrictAndTaluka(
                normalizedDistrict, normalizedTaluka);
        if (villages == null || villages.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.success(
                    "No villages found for district/taluka combination", List.of()));
        }
        return ResponseEntity.ok(ApiResponse.success("Villages retrieved successfully", villages));
    }
}
