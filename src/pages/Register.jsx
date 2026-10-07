import React from "react";
import { Link } from "react-router-dom";
import { useApp } from "../AppContext";
import Page from "../components/Page";
import { buttonClass, Field, Form } from "../components/ui";
import logo from "../images/logo2.jpg";

export default function Register({ type }) {
  const { register } = useApp();

  if (!type)
    return (
      <Page title="Register">
        <img src={logo} alt="Mee Matadar" className="mx-auto w-50" />
        <div className="mt-6 flex flex-col gap-4">
          <Link to="/singleuser" className={buttonClass}>Single User</Link>
          <Link to="/corporateuser" className={buttonClass}>Corporate User</Link>
        </div>
      </Page>
    );

  const corporate = type === "corporate";
  return (
    <Page title={corporate ? "Corporate User" : "Single User"}>
      <Form submit="Create account" action={(form) => register({ ...form, type })}>
        <Field label="Full name" name="fullName" autoComplete="name" required />
        <Field label="Mobile number" name="mobileNo" type="tel" autoComplete="tel" required />
        <Field label="Email (optional)" name="email" type="email" autoComplete="email" />
        <Field label="Password, at least 8 characters" name="password" type="password" autoComplete="new-password" minLength={8} required />
        <Field label={corporate ? "Business name" : "Business name (optional)"} name="businessName" required={corporate} />
        <Field label="Address (optional)" name="address" />
        <p className="text-sm text-gray-600">Your account is kept in this browser only.</p>
      </Form>
      <p className="text-center mt-4">
        Already a user? <Link to="/" className="text-blue-700 font-bold">Login</Link>
      </p>
    </Page>
  );
}
