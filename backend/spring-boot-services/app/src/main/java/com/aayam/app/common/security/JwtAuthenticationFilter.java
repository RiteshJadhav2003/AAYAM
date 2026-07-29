package com.aayam.app.common.security;

import com.aayam.app.common.identity.UserRoleLookupRepository;
import com.aayam.app.common.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Reads the Bearer token issued by the .NET login endpoint and populates
 * Spring Security's context from it. This service never issues its own
 * tokens - it only ever validates ones that came from AayamApi.
 *
 * The JWT is only used to establish WHO is calling (the userId in the "sub"
 * claim). Their ROLE is looked up fresh from the same AspNetUserRoles /
 * AspNetRoles tables .NET's RolesController manages, via
 * UserRoleLookupRepository - not from whatever Role claim happens to be
 * baked into this particular token. That means a role change made through
 * /api/roles/assign-role takes effect on the very next request, without
 * needing the user to log out and back in for a fresh token.
 */
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserRoleLookupRepository userRoleLookupRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            try {
                if (jwtUtil.isTokenValid(token)) {
                    String userId = jwtUtil.extractUsername(token);

                    if (userId != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                        List<String> roles = userRoleLookupRepository.findRoleNamesByUserId(Integer.parseInt(userId));

                        List<SimpleGrantedAuthority> authorities = roles.stream()
                                .map(r -> new SimpleGrantedAuthority("ROLE_" + r.toUpperCase()))
                                .collect(Collectors.toList());

                        var authToken = new UsernamePasswordAuthenticationToken(userId, null, authorities);
                        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                        SecurityContextHolder.getContext().setAuthentication(authToken);
                    }
                }
            } catch (Exception ex) {
                SecurityContextHolder.clearContext();
            }
        }

        chain.doFilter(request, response);
    }
}

