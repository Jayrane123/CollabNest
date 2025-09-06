package com.collabnest.service;

import com.collabnest.dto.AttendanceDto;
import com.collabnest.model.Attendance;
import java.util.List;

public interface AttendanceService {
    Attendance markAttendance(AttendanceDto dto);
    List<Attendance> getAttendanceByEvent(Integer eventId);
    List<Attendance> getAttendanceByStudent(Integer studentId);
    List<Attendance> getAttendanceByAlumni(Integer alumniId);

}
