// com.example.project2.repository.StudentRepository
package com.example.project2.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.project2.entity.Student;

public interface StudentRepository extends JpaRepository<Student, Integer> {
    Student findByUserId(int userId); // ✅
}