package com.sprintflow.collaboration.controller;

import com.sprintflow.collaboration.dto.CommentResponse;
import com.sprintflow.collaboration.dto.CreateCommentRequest;
import com.sprintflow.collaboration.service.TaskCommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tasks/{taskId}/comments")
@RequiredArgsConstructor
public class TaskCommentController {

    private final TaskCommentService commentService;

    @PostMapping
    public CommentResponse addComment(
            @PathVariable String taskId,
            @Valid @RequestBody CreateCommentRequest request) {

        return commentService.addComment(taskId, request);
    }

    @GetMapping
    public List<CommentResponse> getComments(
            @PathVariable String taskId) {

        return commentService.getComments(taskId);
    }
}