import React from "react";
import AuthForm from "../AuthForm";

export default function Register() {
  return (
    <AuthForm registering>
      <div className="dealer-auth-fields">
        <label>First name<input name="firstName" autoComplete="given-name" maxLength="150" required /></label>
        <label>Last name<input name="lastName" autoComplete="family-name" maxLength="150" required /></label>
      </div>
      <label>Email<input name="email" type="email" autoComplete="email" maxLength="254" required /></label>
      <label>Username<input name="userName" autoComplete="username" maxLength="150" required /></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" minLength="8" maxLength="1024" required /></label>
    </AuthForm>
  );
}
