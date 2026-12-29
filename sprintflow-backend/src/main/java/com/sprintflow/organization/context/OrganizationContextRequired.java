package com.sprintflow.organization.context;

public class OrganizationContextRequired {

    public static OrganizationContext get() {
        OrganizationContext context =
                OrganizationContextHolder.getContext();

        if (context == null) {
            throw new IllegalStateException(
                    "Organization context is required"
            );
        }

        return context;
    }
}