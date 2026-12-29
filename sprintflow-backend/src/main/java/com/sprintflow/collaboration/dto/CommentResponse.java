package com.sprintflow.collaboration.dto;

import com.sprintflow.collaboration.entity.TaskComment;

import java.time.LocalDateTime;

public record CommentResponse(
    String id,
    String taskId,
    String authorId,
    String authorName,
    String content,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
    public static CommentResponse from(TaskComment comment) {
        return new CommentResponse(
            comment.getId(),
            comment.getTask().getId(),
            comment.getAuthor().getId(),
            comment.getAuthor().getName(),
            comment.getContent(),
            comment.getCreatedAt(),
            comment.getUpdatedAt()
        );
    }
}