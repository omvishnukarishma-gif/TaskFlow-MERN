import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "./errorHandler.js";
import { asyncHandler } from "./asyncHandler.js";
import { User } from "../models/User.js";

export const requireAuth = asyncHandler(async (request, _response, next) => {
  const token = request.cookies?.taskflow_session;
  if (!token) {
    throw new HttpError(401, "Authentication required");
  }

  let claims;
  try {
    claims = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "taskflow-api",
      audience: "taskflow-client",
    });
  } catch {
    throw new HttpError(401, "Authentication required");
  }

  if (typeof claims === "string" || !claims.sub) {
    throw new HttpError(401, "Authentication required");
  }

  const user = await User.findById(claims.sub).select("_id name email");
  if (!user) {
    throw new HttpError(401, "Authentication required");
  }

  request.user = user;
  next();
});
