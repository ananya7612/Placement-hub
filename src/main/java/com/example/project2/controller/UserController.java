package com.example.project2.controller;

import com.example.project2.entity.User;
import com.example.project2.service.UserService;
import com.example.project2.security.JwtUtil;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/users")
@CrossOrigin("*")
public class UserController {

    @Autowired
    private UserService service;

    // REGISTER
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User u){
        try{
            User user = service.register(u);

            Map<String,Object> res = new HashMap<>();
            res.put("id", user.getId());
            res.put("role", user.getRole());
            res.put("username", user.getUsername());

            return ResponseEntity.ok(res);

        }catch(Exception e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User u){
        try{
            User user = service.login(u.getUsername(), u.getPassword());

            String token = JwtUtil.generateToken(user.getUsername(), user.getRole());

            Map<String,Object> res = new HashMap<>();
            res.put("token", token);
            res.put("role", user.getRole());
            res.put("id", user.getId());
            res.put("username", user.getUsername());

            return ResponseEntity.ok(res);

        }catch(Exception e){
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}