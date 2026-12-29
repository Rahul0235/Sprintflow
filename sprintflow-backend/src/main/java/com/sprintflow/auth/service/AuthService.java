package com.sprintflow.auth.service;

import com.sprintflow.auth.dto.RegisterRequest;
import com.sprintflow.auth.dto.RegisterResponse;
import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.common.enums.PlatformRole;
import com.sprintflow.organization.entity.Organization;
import com.sprintflow.organization.entity.OrganizationMember;
import com.sprintflow.organization.repository.OrganizationMemberRepository;
import com.sprintflow.organization.repository.OrganizationRepository;
import com.sprintflow.user.entity.User;
import com.sprintflow.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.UUID;

import com.sprintflow.auth.dto.CurrentUserResponse;
import com.sprintflow.auth.dto.LoginRequest;
import com.sprintflow.auth.dto.LoginResponse;
import com.sprintflow.security.jwt.JwtService;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final OrganizationMemberRepository organizationMemberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        // 1. Normalize and validate email
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists"
            );
        }

        // 2. Create user
        User user = new User();

        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );
        user.setPlatformRole(PlatformRole.USER);

        User savedUser = userRepository.save(user);

        // 3. Create unique organization slug
        String baseSlug = generateSlug(request.getOrganizationName());
        String slug = baseSlug;
        int counter = 1;

        while (organizationRepository.existsBySlug(slug)) {
            slug = baseSlug + "-" + counter++;
        }

        // 4. Create organization
        Organization organization = new Organization();

        organization.setName(request.getOrganizationName().trim());
        organization.setSlug(slug);
        organization.setDescription(
                request.getOrganizationDescription()
        );
        organization.setCreatedBy(savedUser);

        Organization savedOrganization =
                organizationRepository.save(organization);

        // 5. Create organization membership
        OrganizationMember membership = new OrganizationMember();

        membership.setUser(savedUser);
        membership.setOrganization(savedOrganization);
        membership.setRole(OrganizationRole.ORG_ADMIN);
        membership.setMembershipStatus("ACTIVE");

        organizationMemberRepository.save(membership);

        // 6. Return registration response
        return new RegisterResponse(
                "Registration successful",
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedOrganization.getId(),
                savedOrganization.getName(),
                savedOrganization.getSlug(),
                OrganizationRole.ORG_ADMIN.name()
        );
    }

@Transactional
public LoginResponse login(LoginRequest request) {

    // 1. Normalize email
    String email = request.getEmail()
            .trim()
            .toLowerCase(Locale.ROOT);

    // 2. Find user
    User user = userRepository.findByEmail(email)
            .orElseThrow(() ->
                    new IllegalArgumentException(
                            "Invalid email or password"
                    )
            );

    // 3. Verify password
    if (!passwordEncoder.matches(
            request.getPassword(),
            user.getPasswordHash()
    )) {
        throw new IllegalArgumentException(
                "Invalid email or password"
        );
    }

    // 4. Check account status
    if (user.getAccountStatus() !=
            com.sprintflow.common.enums.AccountStatus.ACTIVE) {
        throw new IllegalArgumentException(
                "Your account is not active"
        );
    }

    // 5. Generate access token
    String accessToken = jwtService.generateAccessToken(
            user.getId(),
            user.getEmail()
    );

    // 6. Load organization memberships
    List<OrganizationMember> memberships =
            organizationMemberRepository.findAllByUser_IdWithOrganization(
                    user.getId()
            );

    // 7. Convert memberships into response data
    List<LoginResponse.OrganizationInfo> organizations =
            memberships.stream()
                    .map(membership ->
                            new LoginResponse.OrganizationInfo(
                                    membership.getOrganization().getId(),
                                    membership.getOrganization().getName(),
                                    membership.getOrganization().getSlug(),
                                    membership.getRole().name()
                            )
                    )
                    .toList();

    // 8. Return login response
    return new LoginResponse(
            "Login successful",
            accessToken,
            "Bearer",
            jwtService.getExpirationInSeconds(),
            user.getId(),
            user.getName(),
            user.getEmail(),
            organizations
    );
}

    private String generateSlug(String organizationName) {

        String slug = organizationName
                .trim()
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");

        if (slug.isBlank()) {
            return "organization-" + UUID.randomUUID()
                    .toString().substring(0, 8);
        }

        return slug;
    }

@Transactional(readOnly = true)
public CurrentUserResponse getCurrentUser(String email) {

    User user = userRepository.findByEmail(email)
            .orElseThrow(() ->
                    new IllegalArgumentException("User not found")
            );

    return new CurrentUserResponse(
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getPlatformRole().name()
    );
}

@Transactional(readOnly = true)
public List<LoginResponse.OrganizationInfo> getUserOrganizations(
        String email) {

    User user = userRepository.findByEmail(email)
            .orElseThrow(() ->
                    new IllegalArgumentException("User not found")
            );

    List<OrganizationMember> memberships =
            organizationMemberRepository
                    .findAllByUser_IdWithOrganization(user.getId());

    return memberships.stream()
            .map(membership ->
                    new LoginResponse.OrganizationInfo(
                            membership.getOrganization().getId(),
                            membership.getOrganization().getName(),
                            membership.getOrganization().getSlug(),
                            membership.getRole().name()
                    )
            )
            .toList();
   }

   @Transactional(readOnly = true)
public LoginResponse.OrganizationInfo selectOrganization(
        String email,
        String organizationId) {

    User user = userRepository.findByEmail(email)
            .orElseThrow(() ->
                    new IllegalArgumentException("User not found")
            );

    OrganizationMember membership =
            organizationMemberRepository
                    .findByOrganization_IdAndUser_Id(
                            organizationId,
                            user.getId()
                    )
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "You are not a member of this organization"
                            )
                    );

    if (!"ACTIVE".equals(membership.getMembershipStatus())) {
        throw new IllegalArgumentException(
                "Your organization membership is not active"
        );
    }

    Organization organization = membership.getOrganization();

    return new LoginResponse.OrganizationInfo(
            organization.getId(),
            organization.getName(),
            organization.getSlug(),
            membership.getRole().name()
    );
  }
}
