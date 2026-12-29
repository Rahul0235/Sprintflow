package com.sprintflow.collaboration.service;

import com.sprintflow.collaboration.dto.CommentResponse;
import com.sprintflow.collaboration.dto.CreateCommentRequest;
import com.sprintflow.collaboration.entity.TaskComment;
import com.sprintflow.collaboration.repository.TaskCommentRepository;
import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.repository.OrganizationMemberRepository;
import com.sprintflow.task.entity.Task;
import com.sprintflow.task.repository.TaskRepository;
import com.sprintflow.user.entity.User;
import com.sprintflow.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class TaskCommentService {

    private final TaskCommentRepository commentRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final OrganizationMemberRepository organizationMemberRepository;
    private final ActivityLogService activityLogService;
    private final NotificationService notificationService;

    private static final Pattern MENTION_PATTERN =
            Pattern.compile("(?<![\\w.])@([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,})");

    @Transactional
    public CommentResponse addComment(
            String taskId,
            CreateCommentRequest request) {

        OrganizationContext context = OrganizationContextRequired.get();

        Task task = taskRepository
                .findByIdAndOrganization_Id(taskId, context.organizationId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Task not found"
                ));

        User author = userRepository.findById(context.userId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"
                ));

        TaskComment comment = new TaskComment();
        comment.setId(UUID.randomUUID().toString());
        comment.setOrganization(task.getOrganization());
        comment.setTask(task);
        comment.setAuthor(author);
        comment.setContent(request.content().trim());

        TaskComment saved = commentRepository.save(comment);

        activityLogService.log(
                "TASK",
                task.getId(),
                "COMMENT_ADDED",
                "Comment added to task"
        );

        notifyMentionedUsers(
                saved.getContent(),
                task,
                author,
                context.organizationId()
        );

        return CommentResponse.from(saved);
    }

    private void notifyMentionedUsers(
            String content,
            Task task,
            User author,
            String organizationId) {

        Matcher matcher = MENTION_PATTERN.matcher(content);
        Set<String> mentionedEmails = new LinkedHashSet<>();

        while (matcher.find()) {
            mentionedEmails.add(matcher.group(1).toLowerCase());
        }

        for (String email : mentionedEmails) {

            User mentionedUser = userRepository.findByEmail(email)
                    .orElse(null);

            if (mentionedUser == null) {
                continue;
            }

            if (mentionedUser.getId().equals(author.getId())) {
                continue;
            }

            boolean isOrganizationMember =
                    organizationMemberRepository
                            .existsByOrganization_IdAndUser_Id(
                                    organizationId,
                                    mentionedUser.getId()
                            );

            if (!isOrganizationMember) {
                continue;
            }

            notificationService.create(
                    mentionedUser.getId(),
                    "TASK_MENTION",
                    "You were mentioned in a task",
                    author.getName() + " mentioned you in task: "
                            + task.getTitle(),
                    "TASK",
                    task.getId()
            );
        }
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> getComments(String taskId) {

        OrganizationContext context = OrganizationContextRequired.get();

        if (!taskRepository.existsByIdAndOrganization_Id(
                taskId, context.organizationId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Task not found"
            );
        }

        return commentRepository
                .findAllByOrganization_IdAndTask_IdOrderByCreatedAtAsc(
                        context.organizationId(), taskId
                )
                .stream()
                .map(CommentResponse::from)
                .toList();
    }

    @Transactional
    public void deleteComment(String commentId) {

        OrganizationContext context = OrganizationContextRequired.get();

        TaskComment comment = commentRepository
                .findByIdAndOrganization_Id(
                        commentId, context.organizationId()
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Comment not found"
                ));

        boolean isAuthor = comment.getAuthor().getId()
                .equals(context.userId());

        boolean isAdmin = context.role().name().equals("ORG_ADMIN");

        if (!isAuthor && !isAdmin) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only delete your own comments"
            );
        }

        commentRepository.delete(comment);
    }
}
