package com.collabnest.service;

import com.collabnest.dto.AttendanceDto;
import com.collabnest.model.*;
import com.collabnest.repository.AttendanceRepository;
import com.collabnest.repository.EventRepository;
import com.collabnest.repository.StudentRepository;
import com.collabnest.repository.AlumniRepository;
import com.collabnest.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class AttendanceServiceImpl implements AttendanceService {
    @Autowired
    private AttendanceRepository attendanceRepository;
    @Autowired
    private EventRepository eventRepository;
    @Autowired
    private StudentRepository studentRepository;
    @Autowired
    private AlumniRepository alumniRepository;
    @Autowired
    private UserRepository userRepository;

    @Override
    public Attendance markAttendance(AttendanceDto dto) {
        Attendance attendance = new Attendance();
        if (dto.getAttendanceId() != null) {
            attendance = attendanceRepository.findById(dto.getAttendanceId()).orElse(new Attendance());
        }
        attendance.setAttendanceMarked(true);
        attendance.setMarkedAt(LocalDateTime.now());
        attendance.setUserRole(dto.getUserRole());
        attendance.setIsRegistered(dto.getIsRegistered());
        attendance.setRegisteredAt(dto.getRegisteredAt());
        // Set event
        if (dto.getEventId() != null) {
            eventRepository.findById(dto.getEventId().longValue()).ifPresent(attendance::setEvent);
        }
        // Set student
        if (dto.getStudentId() != null) {
            studentRepository.findById(dto.getStudentId()).ifPresent(attendance::setStudent);
        }
        // Set alumni
        if (dto.getAlumniId() != null) {
            alumniRepository.findById(dto.getAlumniId()).ifPresent(attendance::setAlumni);
        }
        // Set user
        if (dto.getUserId() != null) {
            userRepository.findById(dto.getUserId().longValue()).ifPresent(attendance::setUser);
        }
        return attendanceRepository.save(attendance);
    }

    @Override
    public List<Attendance> getAttendanceByEvent(Integer eventId) {
        return attendanceRepository.findByEvent_Id(eventId);
    }
    @Override
    public List<Attendance> getAttendanceByStudent(Integer studentId) {
        return attendanceRepository.findByStudent_StudentId(studentId);
    }
    @Override
    public List<Attendance> getAttendanceByAlumni(Integer alumniId) {
        return attendanceRepository.findByAlumni_AlumniId(alumniId);
    }

}
