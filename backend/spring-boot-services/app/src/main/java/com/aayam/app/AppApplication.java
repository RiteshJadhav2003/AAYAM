package com.aayam.app;

import org.springframework.boot.SpringApplication;
/*
 SpringApplication is responsible for starting the Spring Boot application.

It creates the Spring container, starts the embedded server, and initializes all beans.
 */
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication 
/* This annotation tells Spring Boot,
"This is the main Spring Boot application."
It enables several Spring Boot features automatically.  */
public class AppApplication {

    public static void main(String[] args) {
        SpringApplication.run(AppApplication.class, args);
        /*  SpringApplication.run(AppApplication.class, args) is responsible
         *  for bootstrapping the Spring Boot application. It creates the 
         *  Spring IoC container, loads the application's configuration, 
         *  performs component scanning, initializes all Spring beans, 
         *  applies auto-configuration based on the project's dependencies,
         *   and starts the embedded server such as Tomcat. After these 
         *   steps are completed, the application becomes ready to handle 
         *   client requests. It also returns the ApplicationContext, 
         *   which manages all the Spring beans throughout the application
         *   's lifecycle.  */
    }
}