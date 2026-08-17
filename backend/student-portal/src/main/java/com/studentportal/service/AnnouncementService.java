package com.studentportal.service;

import com.studentportal.dto.AnnouncementDto;
import com.studentportal.entity.Announcement;
import com.studentportal.entity.Role;
import com.studentportal.entity.User;
import com.studentportal.exception.ResourceNotFoundException;
import com.studentportal.repository.AnnouncementRepository;
import com.studentportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<AnnouncementDto> getAnnouncementsForStudent() {
        return announcementRepository.findByTargetRoleOrNull(Role.STUDENT).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AnnouncementDto> getAllAnnouncements() {
        return announcementRepository.findAllByOrderByPinnedDescCreatedAtDesc().stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public AnnouncementDto createAnnouncement(AnnouncementDto dto, String authorEmail) {
        User author = userRepository.findByEmail(authorEmail).orElse(null);
        Announcement a = Announcement.builder()
                .title(dto.getTitle()).content(dto.getContent())
                .postedBy(author)
                .targetRole(dto.getTargetRole() != null ? Role.valueOf(dto.getTargetRole()) : null)
                .pinned(dto.isPinned()).build();
        return toDto(announcementRepository.save(a));
    }

    @Transactional
    public AnnouncementDto updateAnnouncement(Long id, AnnouncementDto dto) {
        Announcement a = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement", "id", id));
        if (dto.getTitle() != null) a.setTitle(dto.getTitle());
        if (dto.getContent() != null) a.setContent(dto.getContent());
        if (dto.getTargetRole() != null) a.setTargetRole(Role.valueOf(dto.getTargetRole()));
        a.setPinned(dto.isPinned());
        return toDto(announcementRepository.save(a));
    }

    @Transactional
    public void deleteAnnouncement(Long id) {
        if (!announcementRepository.existsById(id))
            throw new ResourceNotFoundException("Announcement", "id", id);
        announcementRepository.deleteById(id);
    }

    public AnnouncementDto toDto(Announcement a) {
        return AnnouncementDto.builder()
                .id(a.getId()).title(a.getTitle()).content(a.getContent())
                .postedById(a.getPostedBy() != null ? a.getPostedBy().getId() : null)
                .postedByName(a.getPostedBy() != null ? a.getPostedBy().getName() : "System")
                .targetRole(a.getTargetRole() != null ? a.getTargetRole().name() : null)
                .pinned(a.isPinned())
                .createdAt(a.getCreatedAt()).updatedAt(a.getUpdatedAt()).build();
    }
}
