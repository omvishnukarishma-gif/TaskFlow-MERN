import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { getApiError } from "../../lib/api.js";
import { useAuth } from "./AuthContext.jsx";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters.").max(80),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters.").max(72),
});

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [requestError, setRequestError] = useState("");
  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(values) {
    setRequestError("");
    try {
      if (isRegister) await register(values);
      else await login(values);
      navigate("/", { replace: true });
    } catch (error) {
      setRequestError(getApiError(error));
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-heading">
        <Link className="brand-mark" to="/login" aria-label="TaskFlow home">
          taskflow<span>.</span>
        </Link>
        <p className="auth-kicker">{isRegister ? "START WITH A CLEAR PLAN" : "WELCOME BACK"}</p>
        <h1 id="auth-heading">{isRegister ? "Create your account" : "Sign in to TaskFlow"}</h1>
        <p className="auth-description">
          {isRegister
            ? "A calmer way to keep your work moving."
            : "Pick up where you left off and keep your day on track."}
        </p>

        <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          {isRegister && (
            <label>
              Full name
              <input autoComplete="name" {...registerField("name")} />
              {errors.name && <span className="field-error">{errors.name.message}</span>}
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...registerField("email")}
            />
            {errors.email && <span className="field-error">{errors.email.message}</span>}
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              {...registerField("password")}
            />
            {errors.password && <span className="field-error">{errors.password.message}</span>}
          </label>
          {requestError && <p className="form-error" role="alert">{requestError}</p>}
          <button className="primary-button" disabled={isSubmitting} type="submit">
            {isSubmitting
              ? "Please wait…"
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to TaskFlow?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
      <aside className="auth-aside" aria-hidden="true">
        <div className="aside-orbit orbit-one" />
        <div className="aside-orbit orbit-two" />
        <div className="aside-copy">
          <p>LESS SCATTER.<br />MORE MOMENTUM.</p>
          <span>Make space for the work that matters.</span>
        </div>
      </aside>
    </main>
  );
}
