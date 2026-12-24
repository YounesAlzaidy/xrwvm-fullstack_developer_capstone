import React, { useState } from "react";
import { Link } from "react-router-dom";

import { authRequest, saveSession } from "../authClient";
import Header from "./Header/Header";

export default function AuthForm({ registering = false, children }) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const heading = registering ? "Create an account" : "Log in";

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = Object.fromEntries(new FormData(event.currentTarget));
      const result = await authRequest(registering ? "register" : "login", payload);
      saveSession(result);
      window.location.assign("/");
    } catch (failure) {
      setError(failure.message || "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="dealer-page">
      <Header showAccount={false} />
      <main className="dealer-wrap">
        <section className="dealer-auth" aria-labelledby="auth-title">
          <div className="dealer-auth-intro">
            <p className="dealer-label">Best Cars account</p>
            <h1 id="auth-title">{heading}</h1>
            <p>{registering ? "Join Best Cars to take part in dealership reviews." : "Sign in to your Best Cars account."}</p>
          </div>
          <form className="dealer-auth-form" onSubmit={submit}>
            {children ?? (
              <>
                <label>Username<input name="userName" autoComplete="username" maxLength="150" required /></label>
                <label>Password<input name="password" type="password" autoComplete="current-password" maxLength="1024" required /></label>
              </>
            )}
            {error && <p className="dealer-auth-error" role="alert">{error}</p>}
            <button className="dealer-button dealer-button-primary" type="submit" disabled={submitting}>
              {submitting ? "Please wait…" : registering ? "Register" : "Log in"}
            </button>
            <p className="dealer-auth-alternate">
              {registering ? "Already have an account? " : "New to Best Cars? "}
              <Link to={registering ? "/login/" : "/register/"}>{registering ? "Log in" : "Create an account"}</Link>
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}
