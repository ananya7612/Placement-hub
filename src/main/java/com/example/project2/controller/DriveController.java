package com.example.project2.controller;
import com.example.project2.security.JwtUtil;
import com.example.project2.entity.Drive;
import com.example.project2.service.DriveService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
@RestController
@RequestMapping("/drives")
@CrossOrigin("*")
public class DriveController {

    @Autowired
    private DriveService service;

    @PostMapping
    public Drive add(
        @RequestHeader("Authorization") String header,
        @RequestBody Drive d){

        String token = header.replace("Bearer ","");
        JwtUtil.validateToken(token);

        return service.add(d);
    }

    @GetMapping
    public List<Drive> getAll(@RequestHeader("Authorization") String header){

        String token = header.replace("Bearer ","");
        JwtUtil.validateToken(token);

        return service.getAll();
    }
}