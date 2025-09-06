package com.collabnest.repository;

import com.collabnest.model.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Integer> {
    List<Attendance> findByEvent_Id(Integer eventId);
    List<Attendance> findByStudent_StudentId(Integer studentId);
    List<Attendance> findByAlumni_AlumniId(Integer alumniId);

}
