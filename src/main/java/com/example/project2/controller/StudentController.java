package com.example.project2.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.project2.entity.Student;
import com.example.project2.service.StudentService;

@CrossOrigin("*")
@RestController
@RequestMapping("/students")
public class StudentController {

    @Autowired
    private StudentService service;

    @PostMapping
    public Student add(@RequestBody Student s){
        return service.add(s);
    }
     @GetMapping("/user/{id}")
    public Student getByUserId(@PathVariable int id){
        return service.getByUserId(id);
    }
    
   
}