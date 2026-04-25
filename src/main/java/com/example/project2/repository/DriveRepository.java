package com.example.project2.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.project2.entity.Drive;

public interface DriveRepository extends JpaRepository<Drive, Integer> {}