package com.quickcart.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

import com.quickcart.model.User;
import com.quickcart.service.UserService;
import com.quickcart.service.EmailService;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/auth")
public class UserController {

    @Autowired
    private UserService userService;
    
    @Autowired
    private EmailService emailService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User user) {
        try {
            User validUser = userService.login(user.getEmail(), user.getPassword());
            
            if (validUser != null) {
                return ResponseEntity.ok("Login Successful");
            } else {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                   .body("Invalid Credentials");
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                               .body("Error: " + e.getMessage());
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        try {
            User registeredUser = userService.register(user);
            
            // Send welcome email
            emailService.sendWelcomeEmail(registeredUser);
            
            return ResponseEntity.status(HttpStatus.CREATED)
                               .body("Registration Successful");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                               .body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/test")
    public String test() {
        return "UserController is working! Auth API is ready.";
    }
}