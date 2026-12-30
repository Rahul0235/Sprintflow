import { createContext, useContext, useEffect, useState } from "react";

import { authService } from "../services/authService";
import { setAccessToken, setOrganizationId } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = async (credentials) => {
    const data = await authService.login(credentials);

    setUser({
      userId: data.userId,
      userName: data.userName,
      email: data.email,
      platformRole: data.platformRole || "USER",
    });

    setOrganizations(data.organizations || []);
    setSelectedOrganization(null);
    setOrganizationId(null);
    localStorage.removeItem("sprintflow_organization");

    return data;
  };

  const register = async (registrationData) => {
    return await authService.register(registrationData);
  };

  const selectOrganization = async (organization) => {
    const result = await authService.selectOrganization(
      organization.organizationId,
    );

    setOrganizationId(result.organizationId);

    setSelectedOrganization(result);

    localStorage.setItem("sprintflow_organization", result.organizationId);

    return result;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setAccessToken(null);
      setOrganizationId(null);
      setUser(null);
      setOrganizations([]);
      setSelectedOrganization(null);
      localStorage.removeItem("sprintflow_organization");
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await authService.refresh();

        const [currentUser, orgs] = await Promise.all([
          authService.getCurrentUser(),
          authService.getOrganizations(),
        ]);

        setUser(currentUser);
        setOrganizations(orgs);

        const savedOrganizationId = localStorage.getItem(
          "sprintflow_organization",
        );

        if (savedOrganizationId) {
          const organization = orgs.find(
            (org) => org.organizationId === savedOrganizationId,
          );

          if (organization) {
            await selectOrganization(organization);
          } else {
            localStorage.removeItem("sprintflow_organization");
          }
        }
      } catch {
        setAccessToken(null);
        setOrganizationId(null);
        setUser(null);
        setOrganizations([]);
        setSelectedOrganization(null);
        localStorage.removeItem("sprintflow_organization");
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        organizations,
        selectedOrganization,
        loading,
        login,
        register,
        logout,
        selectOrganization,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
