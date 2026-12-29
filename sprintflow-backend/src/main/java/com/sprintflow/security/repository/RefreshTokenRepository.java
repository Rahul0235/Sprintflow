package com.sprintflow.security.repository;

import com.sprintflow.security.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RefreshTokenRepository
        extends JpaRepository<RefreshToken, String> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    List<RefreshToken> findAllByUser_Id(String userId);

    List<RefreshToken> findAllByUser_IdAndRevokedFalse(String userId);

    boolean existsByTokenHashAndRevokedFalse(String tokenHash);
}
