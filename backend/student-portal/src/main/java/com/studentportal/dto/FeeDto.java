package com.studentportal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeeDto {
    private Long id;
    private Long studentId;
    private String studentName;
    private String rollNumber;
    private Double amount;
    private String feeType;
    private String description;
    private LocalDate dueDate;
    private LocalDateTime paidAt;
    private String status;
    private String paymentMethod;
    private String transactionId;
    private LocalDateTime createdAt;
}
