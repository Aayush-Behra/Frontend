import axios from "axios";

/**
 * Single configured axios instance for the whole app. Centralizing the
 * base URL here means feature services (personaService, chatService, ...)
 * stay thin and never touch request config directly.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});
