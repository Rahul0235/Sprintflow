
package com.sprintflow.organization.filter;

import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.context.OrganizationContextHolder;
import com.sprintflow.organization.service.OrganizationContextService;
import com.sprintflow.user.repository.UserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class OrganizationContextFilter extends OncePerRequestFilter {

    private final OrganizationContextService organizationContextService;
    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        try {
            Authentication authentication =
                    SecurityContextHolder.getContext().getAuthentication();

            String organizationId =
                    request.getHeader("X-Organization-Id");

            if (authentication != null
                    && authentication.isAuthenticated()
                    && !"anonymousUser".equals(authentication.getPrincipal())
                    && organizationId != null
                    && !organizationId.isBlank()) {

                String email = authentication.getName();

                String userId = userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new IllegalArgumentException("User not found")
                        )
                        .getId();

                OrganizationContext context =
                        organizationContextService.getContext(
                                userId,
                                organizationId
                        );

                OrganizationContextHolder.setContext(context);
            }

            filterChain.doFilter(request, response);

        } catch (IllegalArgumentException exception) {

            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.setContentType("application/json");

            response.getWriter().write(
               "{\"message\":\"" + exception.getMessage() + "\"}"
            );

        } finally {
            OrganizationContextHolder.clear();
        }
    }
}
