package com.sprintflow.organization.context;

public final class OrganizationContextHolder {

    private static final ThreadLocal<OrganizationContext> CONTEXT =
            new ThreadLocal<>();

    private OrganizationContextHolder() {}

    public static void setContext(OrganizationContext context) {
        CONTEXT.set(context);
    }

    public static OrganizationContext getContext() {
        return CONTEXT.get();
    }

    public static void clear() {
        CONTEXT.remove();
    }
}
