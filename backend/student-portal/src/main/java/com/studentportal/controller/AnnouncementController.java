package com.studentportal.controller;

import com.studentportal.dto.AnnouncementDto;
import com.studentportal.dto.ApiResponse;
import com.studentportal.service.AnnouncementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/announcements")
@RequiredArgsConstructor
public class AnnouncementController {

    private final AnnouncementService announcementService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AnnouncementDto>>> getAnnouncements(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "false") boolean all) {
        List<AnnouncementDto> list = all
                ? announcementService.getAllAnnouncements()
                : announcementService.getAnnouncementsForStudent();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AnnouncementDto>> create(
            @RequestBody AnnouncementDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Created", announcementService.createAnnouncement(dto, userDetails.getUsername())));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AnnouncementDto>> update(@PathVariable Long id, @RequestBody AnnouncementDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Updated", announcementService.updateAnnouncement(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        announcementService.deleteAnnouncement(id);
        return ResponseEntity.ok(ApiResponse.success("Deleted"));
    }
}
