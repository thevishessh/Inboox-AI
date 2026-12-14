"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-4 inset-x-0 z-50 px-4" aria-label="Main">
      <div className="glass mx-auto max-w-5xl rounded-full flex justify-between h-16 items-center pl-6 pr-2">
        <Link href="/" className="font-display text-xl text-ink no-underline rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
          Inboox AI
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex gap-1 items-center">
          <Link href="#features" className="navlink">Features</Link>
          <Link href="#how-it-works" className="navlink">How it works</Link>
          <Link href="#pricing" className="navlink">Pricing</Link>
          <Link href="/login" className="navlink">Login</Link>
          <Link href="/signup" className="btn ml-2">
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            className="iconlink"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="md:hidden glass mx-auto max-w-5xl mt-2 p-4 grid gap-1">
          <Link href="#features" onClick={() => setIsOpen(false)} className="navlink block">Features</Link>
          <Link href="#how-it-works" onClick={() => setIsOpen(false)} className="navlink block">How it works</Link>
          <Link href="#pricing" onClick={() => setIsOpen(false)} className="navlink block">Pricing</Link>
          <Link href="/login" onClick={() => setIsOpen(false)} className="navlink block">Login</Link>
          <Link
            href="/signup"
            onClick={() => setIsOpen(false)}
            className="btn mt-2"
          >
            Get Started
          </Link>
        </div>
      )}
    </nav>
  );
}
