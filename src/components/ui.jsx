import React, { useState } from "react";

const button = "w-full p-2 rounded-full text-center text-white bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 cursor-pointer";
export const buttonClass = button;
export const Button = (props) => <button type="button" {...props} className={button} />;

const field = "w-full mt-1 p-2 border rounded-xl border-purple-700 font-normal";
export const Field = ({ label, area, ...input }) => (
  <label className="block text-sm font-semibold">
    {label}
    {area ? <textarea rows={4} {...input} className={field} /> : <input {...input} className={field} />}
  </label>
);

/** A form that shows the error of its action and blocks a second click meanwhile. */
export function Form({ action, submit, children }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    setBusy(true);
    try {
      await action(Object.fromEntries(new FormData(form)), form);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {children}
      {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}
      <Button type="submit" disabled={busy}>{busy ? "Please wait..." : submit}</Button>
    </form>
  );
}
