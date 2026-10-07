import React, { useState } from "react";
import { CiShare2 } from "react-icons/ci";
import { IoIosArrowBack, IoMdMenu } from "react-icons/io";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../AppContext";
import Menu from "./Menu";

/** The phone sized frame with the title bar that every screen shares. */
export default function Page({ title, back = true, children }) {
  const { user } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center">
      <div className="relative w-full max-w-[420px] min-h-screen bg-white shadow-md p-4">
        <header className="flex items-center gap-3 p-2 mb-4 border-b text-2xl">
          {user && <button aria-label="Open menu" onClick={() => setMenuOpen(true)}><IoMdMenu /></button>}
          {back && <button aria-label="Back" onClick={() => navigate(-1)}><IoIosArrowBack /></button>}
          <h1 className="text-lg font-semibold grow text-center">{title}</h1>
          {user && <Link to="/shareapp" aria-label="Share this app"><CiShare2 /></Link>}
        </header>
        {children}
        {menuOpen && <Menu close={() => setMenuOpen(false)} />}
      </div>
    </div>
  );
}
