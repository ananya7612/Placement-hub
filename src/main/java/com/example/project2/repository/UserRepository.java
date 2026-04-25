package com.example.project2.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.project2.entity.User;

public interface UserRepository extends JpaRepository<User, Integer> {

    User findByUsername(String username);

    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
}