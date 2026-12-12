
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      credentials: "include",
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

export { registerUser, loginUser, logoutUser, getUserProfile };
