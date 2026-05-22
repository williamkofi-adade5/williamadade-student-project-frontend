// API Client helper for communicating with the Render backend
const DEFAULT_BACKEND_URL = "http://localhost:5000/api";

export const getApiUrl = () => {
  return import.meta.env.VITE_API_URL || DEFAULT_BACKEND_URL;
};

// Helper for headers
const getHeaders = (hasAuth = true) => {
  const headers = {
    "Content-Type": "application/json",
  };
  if (hasAuth) {
    const token = localStorage.getItem("williamadade_crypto_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
};

// Error handler
const handleResponse = async (response) => {
  const contentType = response.headers.get("content-type");
  let data;
  if (contentType && contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = { message: await response.text() };
  }

  if (!response.ok) {
    throw new Error(data.message || data.error || "An error occurred");
  }
  return data;
};

export const api = {
  // Authentication
  async register(email, password) {
    const res = await fetch(`${getApiUrl()}/auth/register`, {
      method: "POST",
      headers: getHeaders(false),
      body: JSON.stringify({ email, password }),
    });
    const data = await handleResponse(res);
    if (data.token) {
      localStorage.setItem("williamadade_crypto_token", data.token);
      localStorage.setItem("williamadade_crypto_user", JSON.stringify(data.user));
    }
    return data;
  },

  async login(email, password) {
    const res = await fetch(`${getApiUrl()}/auth/login`, {
      method: "POST",
      headers: getHeaders(false),
      body: JSON.stringify({ email, password }),
    });
    const data = await handleResponse(res);
    if (data.token) {
      localStorage.setItem("williamadade_crypto_token", data.token);
      localStorage.setItem("williamadade_crypto_user", JSON.stringify(data.user));
    }
    return data;
  },

  logout() {
    localStorage.removeItem("williamadade_crypto_token");
    localStorage.removeItem("williamadade_crypto_user");
  },

  isAuthenticated() {
    return !!localStorage.getItem("williamadade_crypto_token");
  },

  getUser() {
    const userStr = localStorage.getItem("williamadade_crypto_user");
    return userStr ? JSON.parse(userStr) : null;
  },

  // User Profile and Balances
  async getProfile() {
    const res = await fetch(`${getApiUrl()}/user/profile`, {
      method: "GET",
      headers: getHeaders(true),
    });
    const data = await handleResponse(res);
    localStorage.setItem("williamadade_crypto_user", JSON.stringify(data.user));
    return data;
  },

  async addMockFunds(amount = 10000) {
    const res = await fetch(`${getApiUrl()}/user/add-funds`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify({ amount }),
    });
    const data = await handleResponse(res);
    localStorage.setItem("williamadade_crypto_user", JSON.stringify(data.user));
    return data;
  },

  async resetBalances() {
    const res = await fetch(`${getApiUrl()}/user/reset`, {
      method: "POST",
      headers: getHeaders(true),
    });
    const data = await handleResponse(res);
    localStorage.setItem("williamadade_crypto_user", JSON.stringify(data.user));
    return data;
  },

  // Crypto Rates
  async getRates() {
    const res = await fetch(`${getApiUrl()}/crypto/rates`, {
      method: "GET",
      headers: getHeaders(false),
    });
    return await handleResponse(res);
  },

  // Trading
  async trade({ action, cryptoId, amount, mode }) {
    // action: 'buy' or 'sell'
    // mode: 'cash' (amount in USD) or 'crypto' (amount in crypto quantity)
    const res = await fetch(`${getApiUrl()}/transactions/trade`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify({ action, cryptoId, amount, mode }),
    });
    return await handleResponse(res);
  },

  // Transactions Ledger
  async getTransactions() {
    const res = await fetch(`${getApiUrl()}/transactions`, {
      method: "GET",
      headers: getHeaders(true),
    });
    return await handleResponse(res);
  },
};
