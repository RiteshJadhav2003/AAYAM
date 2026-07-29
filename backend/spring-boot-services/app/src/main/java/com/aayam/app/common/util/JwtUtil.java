package com.aayam.app.common.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Base64;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.function.Function;

/**
 * Validates JWTs issued by the .NET AayamApi (TokenService.cs) - this Spring
 * Boot service does NOT issue its own tokens or own a Users table. Auth,
 * registration, and login all live on the .NET side; this service just needs
 * to trust the same token.
 *
 * Two things have to match .NET exactly for a token to validate here:
 *
 * 1. The signing key: appsettings.json stores "Jwt:Key" as a *Base64-encoded*
 *    string and .NET does `Convert.FromBase64String(base64Key)` before using
 *    it as raw HMAC key bytes. The previous version of this file did
 *    `secret.getBytes(StandardCharsets.UTF_8)` instead - i.e. it hashed the
 *    base64 *text* itself rather than decoding it, producing a completely
 *    different key and making every .NET-issued token fail signature
 *    validation. Fixed below with Base64.getDecoder().decode(secret).
 *
 * 2. The role claim key: .NET adds roles via
 *    `new Claim(ClaimTypes.Role, role)`, and ClaimTypes.Role's actual string
 *    value is the long URI "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role"
 *    - not the short word "role". That's the JSON key that ends up in the
 *    token payload, so that's the key we have to look up here too.
 */
@Component
public class JwtUtil {

    private static final String DOTNET_ROLE_CLAIM =
            "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role";

    @Value("${jwt.secret}")
    private String secret;

    private Key getSigningKey() {
        byte[] keyBytes = Base64.getDecoder().decode(secret);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    /** The "sub" claim - .NET sets this to the user's int Id, as a string. */
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public Integer extractUserId(String token) {
        String sub = extractUsername(token);
        try {
            return sub != null ? Integer.parseInt(sub) : null;
        } catch (NumberFormatException e) {
            return null;
        }
    }

    /** A user can hold more than one role - .NET emits one claim per role. */
    @SuppressWarnings("unchecked")
    public List<String> extractRoles(String token) {
        Object raw = extractClaim(token, claims -> claims.get(DOTNET_ROLE_CLAIM));
        if (raw == null) return Collections.emptyList();
        if (raw instanceof List) return (List<String>) raw;
        if (raw instanceof String) return Collections.singletonList((String) raw);
        return Collections.emptyList();
    }

    public Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    private Boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    public Boolean isTokenValid(String token) {
        try {
            return !isTokenExpired(token);
        } catch (Exception e) {
            return false;
        }
    }

    public Boolean validateToken(String token, String username) {
        final String extractedUsername = extractUsername(token);
        return (extractedUsername.equals(username) && !isTokenExpired(token));
    }
}
