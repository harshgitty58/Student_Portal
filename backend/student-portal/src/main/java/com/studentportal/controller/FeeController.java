package com.studentportal.controller;

import com.studentportal.dto.ApiResponse;
import com.studentportal.dto.FeeDto;
import com.studentportal.service.FeeService;
import com.studentportal.service.StudentService;
import com.studentportal.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/fees")
@RequiredArgsConstructor
public class FeeController {

    private final FeeService feeService;
    private final UserService userService;
    private final StudentService studentService;

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<FeeDto>>> getMyFees(@AuthenticationPrincipal UserDetails ud) {
        Long studentId = studentService.getStudentByUserId(userService.getCurrentUser(ud.getUsername()).getId()).getId();
        return ResponseEntity.ok(ApiResponse.success(feeService.getStudentFees(studentId)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FeeDto>>> getAllFees() {
        return ResponseEntity.ok(ApiResponse.success(feeService.getAllFees()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<FeeDto>> createFee(@RequestBody FeeDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Fee created", feeService.createFee(dto)));
    }

    @PutMapping("/{id}/pay")
    public ResponseEntity<ApiResponse<FeeDto>> payFee(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        String method = body != null ? body.getOrDefault("paymentMethod", "Online") : "Online";
        return ResponseEntity.ok(ApiResponse.success("Payment successful", feeService.payFee(id, method)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteFee(@PathVariable Long id) {
        feeService.deleteFee(id);
        return ResponseEntity.ok(ApiResponse.success("Deleted"));
    }
}
