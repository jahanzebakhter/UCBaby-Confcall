package com.example.webrtc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                // Require authentication for this specific page (and any sub-paths if needed)
                .requestMatchers("/host").authenticated()
                // Allow public access to all other pages and static assets
                .anyRequest().permitAll()
            )
            // Enable browser popup for HTTP Basic Authentication
            .httpBasic(Customizer.withDefaults());

        return http.build();
    }
}
