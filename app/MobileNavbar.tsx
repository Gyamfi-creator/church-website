
"use client";

import { useState } from "react";
import Link from "next/link";

export default function MobileNavbar() {
  const [open, setOpen] = useState(false);

  const links = [
    { name: "Home", href: "/#home" },
    { name: "About", href: "/#about" },
    { name: "Ministries", href: "/#ministries" },
    { name: "Gallery", href: "/gallery" },
    { name: "Contact", href: "/#contact" },
    { name: "Join Us", href: "/register" },
  ];

  return (
    <div className="relative md:hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        className="rounded-lg px-5 py-4 font-semibold text-blue-950 transition duration-200 hover:bg-blue-950/90 hover:text-yellow-400"
      >
        {open ? "✕" : "☰"}
      </button>

      {open && (
        <div className="absolute right-0 top-16 z-50 w-64 overflow-hidden rounded-xl border border-white/30 bg-white/75 shadow-2xl backdrop-blur-xl animate-[fadeInUp_0.25s_ease-out]">
          <div className="flex flex-col p-3">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-5 py-4 font-semibold text-blue-950 transition duration-200 hover:bg-blue-950 hover:text-yellow-400"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
