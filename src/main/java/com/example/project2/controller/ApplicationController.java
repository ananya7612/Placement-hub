package com.example.project2.controller;

import com.example.project2.entity.Application;
import com.example.project2.service.ApplicationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/applications")
@CrossOrigin("*")
public class ApplicationController {

    @Autowired
    private ApplicationService service;

    // APPLY
    @PostMapping
    public Application apply(@RequestBody Application a){
        return service.apply(a);
    }

    // GET ALL
    @GetMapping
    public List<Application> getAll(){
        return service.getAll();
    }

    // GET BY STUDENT
    @GetMapping("/student/{id}")
    public List<Application> getByStudent(@PathVariable int id){
        return service.getByStudent(id);
    }
}