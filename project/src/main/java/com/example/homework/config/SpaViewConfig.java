package com.example.homework.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class SpaViewConfig implements WebMvcConfigurer {

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/login").setViewName("forward:/index.html");
        registry.addViewController("/register").setViewName("forward:/index.html");
        registry.addViewController("/verify-email").setViewName("forward:/index.html");
        registry.addViewController("/dashboard").setViewName("forward:/index.html");
        registry.addViewController("/courses").setViewName("forward:/index.html");
        registry.addViewController("/courses/**").setViewName("forward:/index.html");
        registry.addViewController("/assignments").setViewName("forward:/index.html");
        registry.addViewController("/assignments/**").setViewName("forward:/index.html");
        registry.addViewController("/submissions/**").setViewName("forward:/index.html");
        registry.addViewController("/grading").setViewName("forward:/index.html");
        registry.addViewController("/gradebook").setViewName("forward:/index.html");
        registry.addViewController("/notifications").setViewName("forward:/index.html");
        registry.addViewController("/profile").setViewName("forward:/index.html");
        registry.addViewController("/settings").setViewName("forward:/index.html");
        registry.addViewController("/admin").setViewName("forward:/index.html");
        registry.addViewController("/404").setViewName("forward:/index.html");
    }
}
