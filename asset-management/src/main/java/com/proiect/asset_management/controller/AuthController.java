package com.proiect.asset_management.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Controller to handle authentication checks.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    /**
     * Simple endpoint to verify credentials.
     * If the user reaches this line, it means Spring Security has already
     * verified the password successfully.
     */
    @GetMapping("/login")
    public ResponseEntity<Map<String, String>> login() {
        return ResponseEntity.ok(Map.of("message", "Login successful", "status", "OK"));
    }
}