import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../AppContext";
import Page from "../components/Page";
import { Field, Form } from "../components/ui";
import { buildMessage, fillName, messageLink, normalMobile, showMobile } from "../store";

export default function SendMessage() {
  const { user, data, save } = useApp();
  const [channel, setChannel] = useState(data.settings.channel);
  const [note, setNote] = useState("");
  const template = data.templates[channel];

  function send({ mobile: input, name, text: written }, form) {
    const text = fillName(written, name);
    const mobile = normalMobile(input);
    if (!mobile) throw new Error("Enter a 10 digit mobile number");
    if (data.blocked.some((entry) => entry.mobile === mobile)) throw new Error(`${showMobile(mobile)} is blocked`);
    if (!text.trim()) throw new Error("Write a message first");

    window.open(messageLink(channel, mobile, buildMessage(text, user, data.settings)), "_blank", "noopener");
    const item = { id: crypto.randomUUID(), mobile, channel, text: text.trim(), at: new Date().toISOString() };
    save({ sent: [item, ...data.sent].slice(0, 500) });
    setNote(`Opened ${channel === "sms" ? "SMS" : "WhatsApp"} for ${showMobile(mobile)}. Press send there.`);
    form.elements.mobile.value = "";
    form.elements.name.value = "";
  }

  return (
    <Page title="Send Message">
      <div className="flex gap-2 mb-4" role="group" aria-label="Send with">
        {[["whatsapp", "WhatsApp"], ["sms", "SMS"]].map(([value, label]) => (
          <button
            key={value}
            aria-pressed={channel === value}
            onClick={() => setChannel(value)}
            className={`grow p-2 rounded-full border border-purple-700 ${channel === value ? "bg-purple-700 text-white" : ""}`}
          >
            {label}
          </button>
        ))}
      </div>
      <Form submit={channel === "sms" ? "Open SMS" : "Open WhatsApp"} action={send}>
        <Field label="Mobile number" name="mobile" type="tel" placeholder="98765 43210" required />
        <Field label="Name (optional), replaces {name} in the message" name="name" maxLength={60} />
        <Field key={channel} label="Message" name="text" area defaultValue={template} maxLength={1000} required />
      </Form>
      {data.templates.file && (
        <p className="mt-3 text-sm">
          To send your file too, <a href={data.templates.file.url} download={data.templates.file.name} className="underline">save {data.templates.file.name}</a> and attach it in the chat.
        </p>
      )}
      {note && <p role="status" className="mt-3 text-green-800">{note}</p>}
      <Link to="/setmedia" className="block mt-6 text-center underline">Change my templates</Link>
    </Page>
  );
}
