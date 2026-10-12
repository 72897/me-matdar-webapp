import React from "react";
import { FaBan, FaHistory, FaImage, FaPaperPlane, FaRegFileAlt, FaShareAlt } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useApp } from "../AppContext";
import Page from "../components/Page";

const features = [
  ["/autocall", "Send Message", FaPaperPlane],
  ["/setmedia", "Templates", FaRegFileAlt],
  ["/dailybanner", "Daily Banner", FaImage],
  ["/history", "Messages Sent", FaHistory],
  ["/blocknumber", "Block Number", FaBan],
  ["/shareapp", "Share App", FaShareAlt],
];

export default function HomePage() {
  const { user, data } = useApp();
  const today = data.sent.filter((item) => new Date(item.at).toDateString() === new Date().toDateString()).length;
  const numbers = [["Messages today", today], ["All messages", data.sent.length], ["Blocked numbers", data.blocked.length]];

  return (
    <Page title="Home Page" back={false}>
      <section className="p-4 rounded-lg bg-purple-700 text-white">
        <h2 className="text-lg font-bold">{user.businessName || user.fullName}</h2>
        <p className="text-sm">User ID {user.userId}</p>
      </section>

      <div className="grid grid-cols-3 gap-3 my-4">
        {features.map(([to, label, Icon]) => (
          <Link key={to} to={to} className="flex flex-col items-center border-2 border-purple-500 p-3 rounded-lg transition-transform hover:scale-105">
            <span className="bg-purple-600 text-white p-2 rounded-full text-xl"><Icon /></span>
            <span className="text-sm mt-2 text-center">{label}</span>
          </Link>
        ))}
      </div>

      <dl>
        {numbers.map(([label, value]) => (
          <div key={label} className="mt-2 p-4 border rounded-lg flex justify-between font-semibold">
            <dt>{label}</dt>
            <dd className="text-purple-700">{value}</dd>
          </div>
        ))}
      </dl>
    </Page>
  );
}
