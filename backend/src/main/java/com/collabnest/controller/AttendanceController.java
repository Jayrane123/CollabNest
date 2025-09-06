package com.collabnest.controller;

import com.collabnest.dto.AttendanceDto;
import com.collabnest.model.Attendance;
import com.collabnest.service.AttendanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "http://localhost:5173")
public class AttendanceController {
    @Autowired
    private AttendanceService attendanceService;

    @PostMapping("/mark")
    public ResponseEntity<Attendance> markAttendance(@RequestBody AttendanceDto dto) {
        Attendance attendance = attendanceService.markAttendance(dto);
        return ResponseEntity.ok(attendance);
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<List<Attendance>> getAttendanceByEvent(@PathVariable Integer eventId) {
        return ResponseEntity.ok(attendanceService.getAttendanceByEvent(eventId));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Attendance>> getAttendanceByStudent(@PathVariable Integer studentId) {
        return ResponseEntity.ok(attendanceService.getAttendanceByStudent(studentId));
    }

    @GetMapping("/alumni/{alumniId}")
    public ResponseEntity<List<Attendance>> getAttendanceByAlumni(@PathVariable Integer alumniId) {
        return ResponseEntity.ok(attendanceService.getAttendanceByAlumni(alumniId));
    }


}
