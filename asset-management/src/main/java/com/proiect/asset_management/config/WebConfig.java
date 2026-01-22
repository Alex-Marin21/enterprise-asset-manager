package com.proiect.asset_management.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Global Configuration for Web Layer.
 * <p>
 * This class handles CORS (Cross-Origin Resource Sharing) settings,
 * allowing the frontend application to communicate with this backend.
 * </p>
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    /**
     * Configures CORS mapping.
     * <p>
     * Allows requests from "http://localhost:5173" (our React app) to access
     * all endpoints ("/**") using standard HTTP methods (GET, POST, PUT, DELETE).
     * </p>
     *
     * @param registry The CorsRegistry to add mappings to.
     */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // Se aplică pe toate URL-urile
                .allowedOrigins("http://localhost:5173") // Doar Frontend-ul nostru are voie
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}