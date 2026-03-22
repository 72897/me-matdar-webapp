import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../AppContext";
import Page from "../components/Page";
import { Button, Field } from "../components/ui";
import { historyCsv, showMobile } from "../store";

export default function History() {
  const { data, save } = useApp();
  const [query, setQuery] = useState("");
  const digits = query.replace(/\D/g, "");
  const shown = data.sent.filter(
    (item) => `${item.name ?? ""} ${item.text}`.toLowerCase().includes(query.toLowerCase()) || (digits && item.mobile.includes(digits))
  );

  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff", historyCsv(shown)], { type: "text/csv" }));
    link.download = "messages.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <Page title="Messages Sent">
      <Field label="Search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      <p className="my-3 text-sm text-gray-600">{shown.length} messages. This list shows what you opened, not whether it was delivered.</p>
      <ul>
        {shown.map((item) => (
          <li key={item.id} className="py-3 border-b">
            <p className="font-semibold">{item.name && `${item.name}, `}{showMobile(item.mobile)} by {item.channel === "sms" ? "SMS" : "WhatsApp"}</p>
            <p className="wrap-anywhere">{item.text}</p>
            <time className="text-sm text-gray-600">{new Date(item.at).toLocaleString("en-IN")}</time>
            <Link to="/autocall" state={{ channel: item.channel, mobile: item.mobile, text: item.text }} className="ml-3 text-sm underline">Send again</Link>
          </li>
        ))}
      </ul>
      {data.sent.length > 0 && (
        <div className="mt-6 space-y-3">
          <Button onClick={download} disabled={shown.length === 0}>Save as CSV</Button>
          <Button onClick={() => window.confirm("Delete the whole list?") && save({ sent: [] })}>Clear list</Button>
        </div>
      )}
    </Page>
  );
}
