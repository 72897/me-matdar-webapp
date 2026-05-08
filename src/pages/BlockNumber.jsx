import React from "react";
import { IoMdClose } from "react-icons/io";
import { useApp } from "../AppContext";
import Page from "../components/Page";
import { Field, Form } from "../components/ui";
import { normalMobile, readNumbers, showMobile } from "../store";

export default function BlockNumber() {
  const { data, save } = useApp();

  function add({ number, name }, form) {
    const mobile = normalMobile(number);
    if (!mobile) throw new Error("Enter a 10 digit mobile number");
    if (data.blocked.some((entry) => entry.mobile === mobile)) throw new Error("This number is already blocked");
    save({ blocked: [...data.blocked, { mobile, name: name.trim() }] });
    form.reset();
  }

  function addMany({ numbers }, form) {
    const { mobiles, wrong } = readNumbers(numbers);
    const fresh = mobiles.filter((mobile) => !data.blocked.some((entry) => entry.mobile === mobile));
    if (fresh.length) save({ blocked: [...data.blocked, ...fresh.map((mobile) => ({ mobile, name: "" }))] });
    form.elements.numbers.value = wrong.join("\n");
    if (wrong.length) throw new Error(`${fresh.length} blocked. These are not mobile numbers: ${wrong.join(", ")}`);
  }

  return (
    <Page title="Blocked Numbers">
      <p className="mb-4 text-sm text-gray-600">You cannot send a message from this app to a blocked number by mistake.</p>
      <Form submit="Block Number" action={add}>
        <Field label="Mobile number" name="number" type="tel" required />
        <Field label="Name (optional)" name="name" maxLength={60} />
      </Form>
      <details className="mt-4">
        <summary className="cursor-pointer underline mb-3">Block several numbers</summary>
        <Form submit="Block All" action={addMany}>
          <Field label="One number per line" name="numbers" area required />
        </Form>
      </details>
      <ul className="mt-6">
        {data.blocked.length === 0 && <li className="text-center text-gray-600">No blocked numbers</li>}
        {data.blocked.map((entry) => (
          <li key={entry.mobile} className="p-2 border-b flex justify-between items-center">
            <span>{showMobile(entry.mobile)} {entry.name}</span>
            <button
              aria-label={`Unblock ${showMobile(entry.mobile)}`}
              onClick={() => save({ blocked: data.blocked.filter((other) => other.mobile !== entry.mobile) })}
              className="text-xl text-red-700"
            >
              <IoMdClose />
            </button>
          </li>
        ))}
      </ul>
    </Page>
  );
}
