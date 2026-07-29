package com.aayam.app.common.identity;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * READ-ONLY. Resolves a user's actual roles by querying ASP.NET Core
 * Identity's own tables directly (AspNetUserRoles joined to AspNetRoles) -
 * the same tables RolesController.cs / RoleService.cs manage on the .NET
 * side. This is the source of truth for "is this user an Admin", not the
 * Role claim baked into whatever JWT they happen to be holding: a role
 * change made through /api/roles/assign-role takes effect immediately here,
 * without waiting for the user to log out/in and get a new token.
 */
@Repository
public interface UserRoleLookupRepository extends JpaRepository<AppUser, Integer> {

    @Query(value = """
            SELECT r.Name FROM AspNetRoles r
            INNER JOIN AspNetUserRoles ur ON ur.RoleId = r.Id
            WHERE ur.UserId = :userId
            """, nativeQuery = true)
    List<String> findRoleNamesByUserId(@Param("userId") Integer userId);
}
