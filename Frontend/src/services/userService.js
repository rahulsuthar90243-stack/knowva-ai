import { apiFetch } from "./api";

async function apiRequest(endpoint, options = {}) {
  try {
    const response = await apiFetch(endpoint, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || result.success === false) {
      throw new Error(result.message || "API request failed");
    }

    return result.data !== undefined ? result.data : result;
  } catch (error) {
    console.error("API request error:", error);
    throw error;
  }
}


const registerUser = async (userData) => {
  return await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

const loginUser = async (credentials) => {
  return await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

const loginWithGoogle = async (credential) => {
  return await apiRequest("/auth/google", {
    method: "POST",
    body: JSON.stringify({ credential }),
  });
}

const logoutUser = async () => {
  return await apiRequest("/auth/logout", {
    method: "POST",
  });
}
const getUserProfile = async () => {
  return await apiRequest("/auth/profile", {
    method: "GET",
  });
}

export { registerUser, loginUser, loginWithGoogle, logoutUser, getUserProfile };
