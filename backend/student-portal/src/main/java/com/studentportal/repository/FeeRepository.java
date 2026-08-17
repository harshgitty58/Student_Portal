package com.studentportal.repository;

import com.studentportal.entity.Fee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface FeeRepository extends JpaRepository<Fee, Long> {
    List<Fee> findByStudentId(Long studentId);
    List<Fee> findByStudentIdAndStatus(Long studentId, Fee.FeeStatus status);

    @Query("SELECT COALESCE(SUM(f.amount), 0) FROM Fee f WHERE f.student.id = :studentId AND f.status = 'PENDING'")
    Double sumPendingByStudentId(@Param("studentId") Long studentId);

    @Query("SELECT COALESCE(SUM(f.amount), 0) FROM Fee f WHERE f.student.id = :studentId AND f.status = 'PAID'")
    Double sumPaidByStudentId(@Param("studentId") Long studentId);
}
