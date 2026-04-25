package com.example.project2.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

import com.example.project2.entity.Application;

public interface ApplicationRepository extends JpaRepository<Application, Integer> {

    // get all applications of a student
    List<Application> findByStudentId(int studentId);

    // get all applications for a drive (useful for admin)
    List<Application> findByDriveId(int driveId);

    // check if already applied (prevents duplicate apply)
    boolean existsByStudentIdAndDriveId(int studentId, int driveId);
}