import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../middleware/errorHandler.js";
import { User } from "../models/User.js";

const PASSWORD_ROUNDS = 12;

export async function registerUser({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, PASSWORD_ROUNDS);
  return User.create({ name, email: email.toLowerCase(), passwordHash });
}

export async function authenticateUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+passwordHash",
  );
  const passwordMatches =
    user && (await bcrypt.compare(password, user.passwordHash));

  if (!passwordMatches) {
    throw new HttpError(401, "Email or password is incorrect");
  }

  return user;
}

export function createAuthToken(userId) {
  return jwt.sign({}, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: userId.toString(),
    issuer: "taskflow-api",
    audience: "taskflow-client",
    expiresIn: "1h",
  });
}

export function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}
