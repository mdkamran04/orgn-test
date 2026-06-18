"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Analytics", href: "/analytics" },
  { label: "Budgets", href: "/budgets" },
  { label: "Reach Us", href: "#contact" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="relative z-10 px-8 py-6 max-w-7xl mx-auto w-full">
      <div className="flex items-center justify-between">
        {/* Brand */}
        <Link
          href="/"
          className="text-3xl tracking-tight text-white"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          Velorah<sup className="text-sm">&reg;</sup>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm text-white/80 hover:text-white transition-opacity duration-300"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* CTA Button */}
        <Link
          href="/dashboard"
          className="liquid-glass-btn rounded-full px-6 py-2.5 text-sm hidden md:inline-block"
        >
          Open Dashboard
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden text-white p-2"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden mt-4 pb-4 border-t border-white/10 pt-4 flex flex-col gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm text-white/80 hover:text-white transition-opacity duration-300"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/dashboard"
            className="liquid-glass-btn rounded-full px-6 py-2.5 text-sm text-center mt-2"
            onClick={() => setMobileOpen(false)}
          >
            Open Dashboard
          </Link>
        </div>
      )}
    </nav>
  );
}
