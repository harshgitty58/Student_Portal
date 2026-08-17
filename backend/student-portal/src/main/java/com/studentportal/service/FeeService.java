package com.studentportal.service;

import com.studentportal.dto.FeeDto;
import com.studentportal.entity.Fee;
import com.studentportal.entity.Student;
import com.studentportal.exception.ResourceNotFoundException;
import com.studentportal.repository.FeeRepository;
import com.studentportal.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FeeService {

    private final FeeRepository feeRepository;
    private final StudentRepository studentRepository;

    @Transactional(readOnly = true)
    public List<FeeDto> getStudentFees(Long studentId) {
        return feeRepository.findByStudentId(studentId).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<FeeDto> getAllFees() {
        return feeRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public FeeDto createFee(FeeDto dto) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", dto.getStudentId()));
        Fee fee = Fee.builder()
                .student(student).amount(dto.getAmount())
                .feeType(dto.getFeeType()).description(dto.getDescription())
                .dueDate(dto.getDueDate() != null ? dto.getDueDate() : LocalDate.now().plusMonths(1))
                .build();
        return toDto(feeRepository.save(fee));
    }

    @Transactional
    public FeeDto payFee(Long feeId, String paymentMethod) {
        Fee fee = feeRepository.findById(feeId)
                .orElseThrow(() -> new ResourceNotFoundException("Fee", "id", feeId));
        if (fee.getStatus() == Fee.FeeStatus.PAID)
            throw new IllegalArgumentException("Fee already paid");
        fee.setStatus(Fee.FeeStatus.PAID);
        fee.setPaidAt(LocalDateTime.now());
        fee.setPaymentMethod(paymentMethod != null ? paymentMethod : "Online");
        fee.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        return toDto(feeRepository.save(fee));
    }

    @Transactional
    public void deleteFee(Long id) {
        if (!feeRepository.existsById(id)) throw new ResourceNotFoundException("Fee", "id", id);
        feeRepository.deleteById(id);
    }

    public Double getPendingFeeTotal(Long studentId) {
        return feeRepository.sumPendingByStudentId(studentId);
    }

    public FeeDto toDto(Fee f) {
        return FeeDto.builder()
                .id(f.getId())
                .studentId(f.getStudent().getId())
                .studentName(f.getStudent().getUser().getName())
                .rollNumber(f.getStudent().getRollNumber())
                .amount(f.getAmount()).feeType(f.getFeeType())
                .description(f.getDescription()).dueDate(f.getDueDate())
                .paidAt(f.getPaidAt()).status(f.getStatus().name())
                .paymentMethod(f.getPaymentMethod())
                .transactionId(f.getTransactionId())
                .createdAt(f.getCreatedAt()).build();
    }
}
