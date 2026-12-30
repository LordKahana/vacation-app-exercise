import axios, { isAxiosError } from "axios";
import { endSession, getToken } from "@/session";

export const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((request) => {
  const token = getToken();
  if (token) request.headers.Authorization = `Bearer ${token}`;
  return request;
});

api.interceptors.response.use(undefined, (error) => {
  const sessionExpired = error.response?.status === 401 && getToken();
  if (!sessionExpired) throw error;

  endSession();
  // The page is reloading. A promise that never settles keeps an error from flashing on the screen.
  return new Promise(() => {});
});

/** The backend's own message when there is one, for example "Wrong email or password". */
export function getErrorMessage(error: unknown): string {
  const message = isAxiosError(error) && error.response?.data?.error;
  return message || "Can't reach the server. Try again in a moment.";
}
