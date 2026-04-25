package com.example.project2.service;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.project2.entity.Student;
import com.example.project2.repository.StudentRepository;

@Service
public class StudentService {

    @Autowired
    private StudentRepository repo;


    public Student getByUserId(int userId){
        return repo.findByUserId(userId);
    }

    public Student add(Student s){ return repo.save(s); }
    public List<Student> getAll(){ return repo.findAll(); }
}