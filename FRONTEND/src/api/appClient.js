const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, code = "api_error", status = 0, details = {}) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json", ...options.headers },
      ...options,
    });
  } catch (error) {
    throw new ApiError(
      `Cannot reach the backend at ${API_BASE_URL}. Confirm that Flask is running.`,
      "backend_unreachable",
    );
  }

  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const apiError = body?.error;
    throw new ApiError(
      apiError?.message || `Backend request failed with HTTP ${response.status}.`,
      apiError?.code,
      response.status,
      apiError?.details,
    );
  }
  return body;
}

export const appClient = {
  health: () => request("/api/health"),
  entities: {
    Scan: {
      list(_sort = "-created_date", limit = 50) {
        return request(`/api/scans?limit=${encodeURIComponent(limit)}`);
      },
      get(id) {
        return request(`/api/scans/${encodeURIComponent(id)}`);
      },
      create(payload) {
        return request("/api/scans", { method: "POST", body: JSON.stringify(payload) });
      },
      delete(id) {
        return request(`/api/scans/${encodeURIComponent(id)}`, { method: "DELETE" });
      },
    },
  },
};

export { API_BASE_URL };
