import React from "react";
import { Link } from "react-router-dom";
import { useApp } from "../AppContext";
import Page from "../components/Page";
import { Field, Form } from "../components/ui";
import logo from "../images/logo.jpg";

export default function Login() {
  const { login } = useApp();
  return (
    <Page title="User Login" back={false}>
      <img src={logo} alt="Mee Matadar" className="mx-auto w-50" />
      <Form submit="Login" action={({ name, password }) => login(name, password)}>
        <Field label="Mobile number or user ID" name="name" autoComplete="username" required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      </Form>
      <p className="text-center mt-4">
        New user? <Link to="/register" className="text-blue-700 font-bold">Register</Link>
      </p>
    </Page>
  );
}
