package com.aayam.app.common.identity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * READ-ONLY mapping onto the .NET side's `AspNetUsers` table (ASP.NET Core
 * Identity - see ApplicationUser.cs). This service does not own user
 * accounts and must never insert/update/delete rows here - registration,
 * login, and profile changes all happen exclusively through the .NET API.
 * This entity exists purely so Aptitude/Technical can resolve a bare
 * `userId` foreign key into a display name + email for admin tracking
 * screens, the same way AdminBehavioralQuizController.GetGlobalUsers() does
 * on the .NET side via `.Include(r => r.User)`.
 */
@Entity
@Table(name = "AspNetUsers")
@Getter
@NoArgsConstructor
public class AppUser {

    @Id
    @Column(name = "Id")
    private Integer id;

    @Column(name = "Name")
    private String name;

    @Column(name = "Email")
    private String email;
}
