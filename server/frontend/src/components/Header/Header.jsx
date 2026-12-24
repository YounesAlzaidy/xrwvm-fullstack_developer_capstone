import React, { useState } from "react";
import { authRequest, saveSession } from "../../authClient";

export default function Header({ showAccount = true }) {
  const [error, setError] = useState("");
  const username = showAccount ? sessionStorage.getItem("username") : null;

  async function logout() {
    try {
      await authRequest("logout");
      saveSession({});
      window.location.assign("/");
    } catch (failure) {
      setError(failure.message || "Could not log out. Please try again.");
    }
  }

  return (
    <header className="dealer-nav">
      <div className="dealer-wrap">
        <a className="dealer-brand" href="/"><span aria-hidden="true">BC</span>Best Cars</a>
        <nav aria-label="Main navigation">
          <a href="/">Home</a>
          <a href="/about/">About Us</a>
          <a href="/contact/">Contact Us</a>
        </nav>
        {username && (
          <div className="dealer-account">
            <span>{username}</span>
            <button type="button" onClick={logout}>Logout</button>
          </div>
        )}
      </div>
      {error && <p className="dealer-wrap" role="alert">{error}</p>}
    </header>
  );
}
