import { env } from "../config/env.js";
import {
  authenticateUser,
  createAuthToken,
  publicUser,
  registerUser,
} from "../services/authService.js";

const COOKIE_NAME = "taskflow_session";
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api/v1",
  maxAge: 60 * 60 * 1000,
};

function setSessionCookie(response, userId) {
  response.cookie(COOKIE_NAME, createAuthToken(userId), COOKIE_OPTIONS);
}

export async function register(request, response) {
  const user = await registerUser(request.validated.body);
  setSessionCookie(response, user._id);
  response.status(201).json({ user: publicUser(user) });
}

export async function login(request, response) {
  const user = await authenticateUser(request.validated.body);
  setSessionCookie(response, user._id);
  response.json({ user: publicUser(user) });
}

export function logout(_request, response) {
  response.clearCookie(COOKIE_NAME, {
    httpOnly: COOKIE_OPTIONS.httpOnly,
    secure: COOKIE_OPTIONS.secure,
    sameSite: COOKIE_OPTIONS.sameSite,
    path: COOKIE_OPTIONS.path,
  });
  response.status(204).end();
}

export function currentUser(request, response) {
  response.json({ user: publicUser(request.user) });
}
