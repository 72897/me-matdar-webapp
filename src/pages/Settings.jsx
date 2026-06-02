import React, { useState } from "react";
import { useApp } from "../AppContext";
import { makeBackup, readBackup } from "../backup";
import Page from "../components/Page";

export default function Settings() {
  const { user, data, save, deleteAccount } = useApp();
  const { settings } = data;
  const change = (next) => save({ settings: { ...settings, ...next } });

  const [note, setNote] = useState("");

  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([makeBackup(data)], { type: "application/json" }));
    link.download = "me-matdar-backup.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async function restore(event) {
    const input = event.target;
    const [file] = input.files;
    if (!file) return;
    try {
      const next = readBackup(await file.text());
      if (window.confirm("Replace the templates, history, blocked numbers and settings of this account?")) {
        save(next);
        setNote("The backup was restored");
      }
    } catch (error) {
      setNote(error.message);
    }
    input.value = "";
  }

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
        <section className="p-3 border rounded-lg space-y-2">
          <h2 className="font-semibold">Backup</h2>
          <p className="text-sm text-gray-600">Everything is only kept in this browser. Save a file to move to another phone.</p>
          <button className="underline" onClick={download}>Save backup</button>
          <label className="block">
            Restore a backup
            <input type="file" accept="application/json,.json" onChange={restore} className="block mt-1 w-full" />
          </label>
          {note && <p role="status">{note}</p>}
        </section>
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
