package com.aayam.app.common.identity;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

// Read-only - see AppUser's javadoc. Never call save()/delete() through this.
@Repository
public interface AppUserRepository extends JpaRepository<AppUser, Integer> {
}
