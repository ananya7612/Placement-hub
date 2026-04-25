package com.example.project2.config;

import com.example.project2.entity.User;
import com.example.project2.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration
public class DatabaseSeeder {

    @Bean
    public CommandLineRunner seedDatabase(UserRepository repo) {
        return args -> {
            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

            // Seed Student (abc / 12345678)
            if (!repo.existsByUsername("abc")) {
                User student = new User();
                student.setUsername("abc");
                student.setEmail("abc@example.com");
                student.setPassword(encoder.encode("12345678")); // Bypassing strict register rules for the requested credentials
                student.setRole("STUDENT");
                repo.save(student);
            }

            // Seed Admin (admin / Admin123)
            if (!repo.existsByUsername("admin")) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setEmail("admin@example.com");
                admin.setPassword(encoder.encode("Admin123"));
                admin.setRole("ADMIN");
                repo.save(admin);
            }

            // Seed Recruiter (recruiter / Recruiter123)
            if (!repo.existsByUsername("recruiter")) {
                User recruiter = new User();
                recruiter.setUsername("recruiter");
                recruiter.setEmail("recruiter@example.com");
                recruiter.setPassword(encoder.encode("Recruiter123"));
                recruiter.setRole("RECRUITER");
                repo.save(recruiter);
            }
        };
    }
}
