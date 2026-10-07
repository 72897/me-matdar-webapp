import React, { useEffect, useRef } from "react";
import { IoMdClose } from "react-icons/io";
import { NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../AppContext";

export const LINKS = [
  ["/home", "Home"],
  ["/autocall", "Send Message"],
  ["/setmedia", "Message Templates"],
  ["/history", "Messages Sent"],
  ["/blocknumber", "Blocked Numbers"],
  ["/dailybanner", "Daily Banner"],
  ["/settings", "Settings"],
  ["/shareapp", "Share App"],
  ["/contactus", "Contact Us"],
];

export default function Menu({ close }) {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label="Menu"
      onClose={close}
      onClick={(event) => event.target === ref.current && ref.current.close()}
      className="m-0 h-full max-h-none w-72 bg-white p-5 backdrop:bg-black/50"
    >
      <button aria-label="Close menu" onClick={() => ref.current.close()} className="text-2xl float-right"><IoMdClose /></button>
      <p className="font-bold text-purple-700 mb-4">Welcome, {user.fullName}</p>
      <nav className="flex flex-col">
        {LINKS.map(([to, label]) => (
          <NavLink key={to} to={to} onClick={close} className={({ isActive }) => `py-2 border-b ${isActive ? "font-bold text-purple-700" : ""}`}>
            {label}
          </NavLink>
        ))}
      </nav>
      <button
        onClick={() => {
          logout();
          navigate("/");
        }}
        className="mt-6 w-full bg-red-700 text-white rounded-full p-2"
      >
        Logout
      </button>
    </dialog>
  );
}
