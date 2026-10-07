import React from "react";
import { useApp } from "../AppContext";
import Page from "../components/Page";

export default function Settings() {
  const { user, data, save, deleteAccount } = useApp();
  const { settings } = data;
  const change = (next) => save({ settings: { ...settings, ...next } });

  return (
    <Page title="Settings">
      <div className="space-y-4">
        <label className="flex justify-between items-center p-3 border rounded-lg">
          Send with
          <select value={settings.channel} onChange={(event) => change({ channel: event.target.value })} className="border p-1 rounded">
            <option value="whatsapp">WhatsApp</option>
            <option value="sms">SMS</option>
          </select>
        </label>
        <label className="flex justify-between items-center p-3 border rounded-lg">
          Add my name and business to messages
          <input type="checkbox" checked={settings.signature} onChange={(event) => change({ signature: event.target.checked })} className="w-5 h-5 accent-purple-700" />
        </label>
        <section className="p-3 border rounded-lg">
          <h2 className="font-semibold">My account</h2>
          <p>{user.fullName}, {user.type === "corporate" ? "corporate" : "single"} user</p>
          <p>{user.userId}</p>
          <button
            className="mt-3 text-red-700 underline"
            onClick={() => window.confirm("Delete this account with its messages and blocked numbers?") && deleteAccount()}
          >
            Delete account
          </button>
        </section>
      </div>
    </Page>
  );
}
