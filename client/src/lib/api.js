import axios from "axios";

export const api = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getApiError(error) {
  return error.response?.data?.error ?? "The request could not be completed.";
}
