package com.example.project2.service;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.project2.entity.Application;
import com.example.project2.repository.ApplicationRepository;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository repo;

    // APPLY
    public Application apply(Application a){
        a.setStatus("applied");
        return repo.save(a);
    }

    // GET ALL
    public List<Application> getAll(){
        return repo.findAll();
    }

    // GET BY STUDENT
    public List<Application> getByStudent(int studentId){
    return repo.findByStudentId(studentId);
}

    // UPDATE STATUS
    public Application updateStatus(int id, String status){
        Application a = repo.findById(id).orElse(null);

        if(a != null){
            a.setStatus(status);
            return repo.save(a);
        }
        return null;
    }
}