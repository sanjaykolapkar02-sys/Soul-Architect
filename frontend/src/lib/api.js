import { useCallback } from "react";
import { useAuth } from "@clerk/react";

const API = `${import.meta.env.REACT_APP_BACKEND_URL}/api`;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const readError = async (res) => {
  try {
    const body = await res.json();
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail)) return body.detail.map((d) => d.msg).join(", ");
  } catch {}
  return `Request failed (${res.status})`;
};

export function useApi() {
  const { getToken } = useAuth();
  return useCallback(
    async (path, { method = "GET", body } = {}) => {
      const token = await getToken();
      const res = await fetch(`${API}${path}`, {
        method,
        headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) throw new ApiError(await readError(res), res.status);
      return res.status === 204 ? null : res.json();
    },
    [getToken]
  );
}
