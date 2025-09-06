package com.collabnest.repository;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.collabnest.model.JobOpening;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobOpeningRepository extends JpaRepository<JobOpening, Long> {
    @Modifying
    @Transactional
    @Query("DELETE FROM JobOpening j WHERE j.id = :jobId AND j.faculty.id = :facultyId")
    int deleteByIdAndFacultyId(@Param("jobId") Long jobId, @Param("facultyId") Long facultyId);
    @Modifying
    @Transactional
    @Query("DELETE FROM JobOpening j WHERE j.id = :jobId AND j.alumni.id = :alumniId")
    int deleteByIdAndAlumniId(@Param("jobId") Long jobId, @Param("alumniId") Long alumniId);
    long countByIdAndAlumniId(Long jobId, Long alumniId);
    List<JobOpening> findByFacultyId(Long facultyId);
    List<JobOpening> findByAlumniId(Long alumniId);
}
