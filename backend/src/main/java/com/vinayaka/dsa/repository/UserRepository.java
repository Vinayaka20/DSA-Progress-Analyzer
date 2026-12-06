
package com.vinayaka.dsa.repository;

import com.vinayaka.dsa.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // Find user using email during login
    Optional<User> findByEmail(String email);

    // Check whether email is already registered
    boolean existsByEmail(String email);
}
