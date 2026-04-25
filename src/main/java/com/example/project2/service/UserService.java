package com.example.project2.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.example.project2.entity.User;
import com.example.project2.repository.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository repo;

    private BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    // REGISTER
    public User register(User u){

        if(u.getUsername() == null || u.getUsername().length() < 3){
            throw new RuntimeException("Username must be at least 3 characters");
        }

        if(repo.existsByUsername(u.getUsername())){
            throw new RuntimeException("Username already exists");
        }

        if(u.getEmail() == null || !u.getEmail().contains("@")){
            throw new RuntimeException("Enter valid email");
        }

        if(repo.existsByEmail(u.getEmail())){
            throw new RuntimeException("Email already registered");
        }

        validatePassword(u.getPassword());

        u.setPassword(encoder.encode(u.getPassword()));

        return repo.save(u);
    }

    // LOGIN
    public User login(String username, String password){

        if(username == null || username.isBlank()){
            throw new RuntimeException("Username is required");
        }

        if(password == null || password.isBlank()){
            throw new RuntimeException("Password is required");
        }

        User user = repo.findByUsername(username);

        if(user == null){
            throw new RuntimeException("Account does not exist");
        }

        if(!encoder.matches(password, user.getPassword())){
            throw new RuntimeException("Incorrect password");
        }

        return user;
    }

    // PASSWORD RULES
    private void validatePassword(String password){

        if(password == null || password.length() < 6){
            throw new RuntimeException("Password must be at least 6 characters");
        }

        if(!password.matches(".*[A-Z].*")){
            throw new RuntimeException("Password must contain an uppercase letter");
        }

        if(!password.matches(".*[0-9].*")){
            throw new RuntimeException("Password must contain a number");
        }
    }
}