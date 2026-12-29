package com.sprintflow.project.repository;

import com.sprintflow.project.entity.ProjectMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectMemberRepository
        extends JpaRepository<ProjectMember, String> {

    List<ProjectMember> findAllByProject_Id(String projectId);

    Optional<ProjectMember> findByProject_IdAndUser_Id(
            String projectId, String userId);

    boolean existsByProject_IdAndUser_Id(
            String projectId, String userId);
}
