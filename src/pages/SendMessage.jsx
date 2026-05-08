import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useApp } from "../AppContext";
import Page from "../components/Page";
import { Field, Form } from "../components/ui";
import { EXAMPLES } from "../examples";
import { buildMessage, fillName, messageLink, nameFor, normalMobile, recentNumbers, sentToday, showMobile, smsParts } from "../store";

export default function SendMessage() {
  const { user, data, save } = useApp();
  const again = useLocation().state; // set by "Send again" in the history
  const [channel, setChannel] = useState(again?.channel ?? data.settings.channel);
  const [note, setNote] = useState("");
  const [example, setExample] = useState("");
  const template = EXAMPLES[example] ?? again?.text ?? data.templates[channel];
  const [typed, setTyped] = useState(null);
  const size = smsParts(buildMessage(typed ?? template, user, data.settings));

  function send({ mobile: input, name, text: written }, form) {
    const text = fillName(written, name);
    const mobile = normalMobile(input);
    if (!mobile) throw new Error("Enter a 10 digit mobile number");
    if (data.blocked.some((entry) => entry.mobile === mobile)) throw new Error(`${showMobile(mobile)} is blocked`);
    if (!text.trim()) throw new Error("Write a message first");
    if (sentToday(data.sent, mobile) && !window.confirm(`You already messaged ${showMobile(mobile)} in the last 24 hours. Send again?`)) return;

    window.open(messageLink(channel, mobile, buildMessage(text, user, data.settings)), "_blank", "noopener");
    const item = { id: crypto.randomUUID(), mobile, name: name.trim(), channel, text: text.trim(), at: new Date().toISOString() };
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
            onClick={() => {
              setChannel(value);
              setTyped(null);
            }}
            className={`grow p-2 rounded-full border border-purple-700 ${channel === value ? "bg-purple-700 text-white" : ""}`}
          >
            {label}
          </button>
        ))}
      </div>
      <Form submit={channel === "sms" ? "Open SMS" : "Open WhatsApp"} action={send}>
        <Field label="Mobile number" name="mobile" type="tel" placeholder="98765 43210" defaultValue={again?.mobile} list="recent" required />
        <datalist id="recent">{recentNumbers(data.sent, data.blocked).map((mobile) => <option key={mobile} value={showMobile(mobile)}>{nameFor(data.sent, mobile)}</option>)}</datalist>
        <Field label="Name (optional), replaces {name} in the message" name="name" maxLength={60} />
        <label className="block text-sm font-semibold">
          Start from an example
          <select
            value={example}
            onChange={(event) => {
              setExample(event.target.value);
              setTyped(null);
            }}
            className="w-full mt-1 p-2 border rounded-xl border-purple-700 font-normal"
          >
            <option value="">My own template</option>
            {Object.keys(EXAMPLES).map((title) => <option key={title}>{title}</option>)}
          </select>
        </label>
        <Field key={`${channel} ${example}`} label="Message" name="text" area defaultValue={template} onChange={(event) => setTyped(event.target.value)} maxLength={1000} required />
        {channel === "sms" && <p className="text-sm text-gray-600">{size.length} characters with your signature, {size.parts} SMS</p>}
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
