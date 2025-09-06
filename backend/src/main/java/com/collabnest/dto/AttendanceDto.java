package com.collabnest.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceDto {
    private Integer attendanceId;
    private Integer eventId;
    private Integer studentId;
    private Integer alumniId;
    private Integer userId;
    private String userRole;
    private Boolean isRegistered;
    private Boolean attendanceMarked;
    private LocalDateTime registeredAt;
    private LocalDateTime markedAt;
}
