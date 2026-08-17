package com.studentportal.repository;

import com.studentportal.entity.Announcement;
import com.studentportal.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {

    @Query("SELECT a FROM Announcement a WHERE a.targetRole IS NULL OR a.targetRole = :role ORDER BY a.pinned DESC, a.createdAt DESC")
    List<Announcement> findByTargetRoleOrNull(@Param("role") Role role);

    List<Announcement> findAllByOrderByPinnedDescCreatedAtDesc();
}
