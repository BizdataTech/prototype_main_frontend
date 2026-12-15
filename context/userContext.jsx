"use client";

import { createContext, useEffect, useState } from "react";
import { toast } from "sonner";

const UserContext = createContext();
const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  let NEXT_PUBLIC_BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  useEffect(() => {
    let url = `${NEXT_PUBLIC_BACKEND_URL}/api/auth/verify/me`;
    const getUserStat = async () => {
      try {
        const response = await fetch(url, {
          method: "GET",
          credentials: "include",
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        console.log("user:", result.user);
        setUser(result.user);
      } catch (error) {
        console.log(error.message);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };
    getUserStat();
  }, []);

  const loginUser = async (userData) => {
    console.log("user login data:", userData);
    try {
      let response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/api/auth/sign-in`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });
      let data = await response.json();
      if (response.status === 401) {
        return {
          wrongCredentials: true,
          error: data.message || "Invalid email or password",
        };
      }
      if (!response.ok) {
        return {
          error: data.message || "Unable to sign in. Please try again.",
        };
      }
      console.log("data:", data);
      console.log("user:", data.user);
      setUser(data.user);
      return true;
    } catch (error) {
      console.error(error.message);
      return {
        error: error.message || "Unable to sign in. Please try again.",
      };
    }
  };
  const registerUser = async (userData) => {
    console.log("user register data:", userData);
    try {
      let response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/api/auth/register`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });
      let data = await response.json();
      if (response.status === 400) {
        return {
          existingUser: true,
          error: data.message || "An account with this email already exists",
        };

      }
      if (!response.ok) {
        return {
          error: data.message || "Unable to create account. Please try again.",
        };
      }
      console.log("data:", data);
      console.log("user:", data.user);
      setUser(data.user);
      return true;
    } catch (error) {
      console.error("error:", error);
      return {
        error: error.message || "Unable to create account. Please try again.",
      };
    }
  };

  const forgotPassword = async (email) => {
    try {
      const response = await fetch(
        `${NEXT_PUBLIC_BACKEND_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        return {
          error: data.message || "Unable to send reset email. Please try again.",
        };
      }
      return { success: true, message: data.message };
    } catch (error) {
      return {
        error: error.message || "Unable to send reset email. Please try again.",
      };
    }
  };

  const resetPassword = async (token, password, confirmPassword) => {
    try {
      const response = await fetch(
        `${NEXT_PUBLIC_BACKEND_URL}/api/auth/reset-password/${encodeURIComponent(token)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, confirmPassword }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        return {
          error: data.message || "Unable to reset password. Please try again.",
        };
      }
      return { success: true, message: data.message };
    } catch (error) {
      return {
        error: error.message || "Unable to reset password. Please try again.",
      };
    }
  };

  const logoutUser = async () => {
    try {
      const response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
      toast.success("User Successfully Logged Out");
    } catch (error) {
      console.error(error.message);
    }
  };

  const updateProfile = async (name) => {
    try {
      const response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/api/auth/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setUser(data.user);
      toast.success("Profile updated successfully!");
      return true;
    } catch (error) {
      toast.error(error.message || "Failed to update profile");
      return false;
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/api/auth/change-password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      toast.success("Password updated successfully!");
      return true;
    } catch (error) {
      toast.error(error.message || "Failed to update password");
      return false;
    }
  };

  const deactivateAccount = async () => {
    try {
      const response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/api/auth/deactivate`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setUser(null);
      toast.success("Account deactivated successfully");
      return true;
    } catch (error) {
      toast.error(error.message || "Failed to deactivate account");
      return false;
    }
  };

  const [addresses, setAddresses] = useState([]);

  useEffect(() => {
    const fetchAddresses = async () => {
      if (!user) {
        setAddresses([]);
        return;
      }
      try {
        const response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/api/auth/addresses`, {
          method: "GET",
          credentials: "include",
        });
        const data = await response.json();
        if (response.ok) {
          setAddresses(data.addresses || []);
        }
      } catch (error) {
        console.error("Fetch addresses error:", error.message);
      }
    };
    fetchAddresses();
  }, [user]);

  const addAddress = async (address) => {
    try {
      const response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/api/auth/addresses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(address),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setAddresses(data.addresses || []);
      toast.success("Address added successfully!");
      return true;
    } catch (error) {
      toast.error(error.message || "Failed to add address");
      return false;
    }
  };

  const deleteAddress = async (addressId) => {
    try {
      const response = await fetch(
        `${NEXT_PUBLIC_BACKEND_URL}/api/auth/addresses/${addressId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setAddresses(data.addresses || []);
      toast.success("Address deleted successfully!");
      return true;
    } catch (error) {
      toast.error(error.message || "Failed to delete address");
      return false;
    }
  };

  const value = {
    user,
    authLoading,
    loginUser,
    registerUser,
    forgotPassword,
    resetPassword,
    logoutUser,
    updateProfile,
    changePassword,
    deactivateAccount,
    addresses,
    addAddress,
    deleteAddress,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export { UserContext, UserProvider };
