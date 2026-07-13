"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Menu, X } from "lucide-react";
import neenjaLogo from "@/public/logos/neenja-mark.png";

const NAV_LINKS = [
  { label: "Desktop Assistant", href: "#" },
  { label: "Web App",           href: "#" },
  { label: "Pricing",           href: "#" },
];

const PRACTICE_ITEMS = [
  { label: "Mock Interview",   desc: "Practice with an AI interviewer" },
  { label: "Interview Coach",  desc: "Get coached on real responses" },
];

const RESOURCE_ITEMS = [
  { label: "Tutorials",    desc: "Step-by-step guides" },
  { label: "Blogs",        desc: "Tips, news & insights" },
  { label: "Comparisons",  desc: "See how Neenja stacks up" },
  { label: "Support",      desc: "Help centre & FAQs" },
  { label: "Free Tools",   desc: "Try our free AI tools" },
];

function DropdownPanel({ items }: { items: { label: string; desc: string }[] }) {
  return (
    <div className="absolute left-0 top-full mt-2.5 min-w-[200px] rounded-[18px] border border-[#e8ecda] bg-white p-2 shadow-[0_20px_60px_rgba(0,0,0,0.13)] z-50">
      {items.map((item) => (
        <div
          key={item.label}
          className="group flex flex-col gap-0.5 rounded-[12px] px-4 py-3 transition-all hover:bg-[#f4f8e8] cursor-pointer"
        >
          <span className="text-[14px] font-semibold text-[#1a2208] group-hover:text-[#90B200] transition-colors">
            {item.label}
          </span>
          <span className="text-[12px] leading-snug text-[#7a8a60]">{item.desc}</span>
        </div>
      ))}
    </div>
  );
}

function NavDropdown({ label, items }: { label: string; items: { label: string; desc: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        onClick={() => setOpen((p) => !p)}
        className="flex items-center gap-1.5 text-[16px] font-[500] text-[#141D34] hover:text-[#90B200] transition-colors"
      >
        {label}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <DropdownPanel items={items} />}
    </div>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#DCDCDC] bg-white">
      <div className="mx-auto w-full max-w-[1440px] px-4 md:px-6">

        {/* Desktop */}
        <nav className="hidden h-[80px] items-center justify-between lg:flex">
          <Link href="/" className="shrink-0">
            <Image src={neenjaLogo} alt="Neenja" width={120} height={45} priority />
          </Link>

          <div className="flex items-center gap-8">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="text-[16px] font-[500] text-[#141D34] hover:text-[#90B200] transition-colors"
              >
                {l.label}
              </Link>
            ))}
            <NavDropdown label="Practice"  items={PRACTICE_ITEMS} />
            <NavDropdown label="Resources" items={RESOURCE_ITEMS} />
          </div>

          <Link
            href="#"
            className="inline-flex h-11 items-center rounded-full bg-[#90B200] px-7 text-[15px] font-bold text-white shadow-[0_4px_16px_rgba(144,178,0,0.35)] transition hover:opacity-90"
          >
            Get started for free!
          </Link>
        </nav>

        {/* Mobile top bar */}
        <div className="flex h-[60px] items-center justify-between lg:hidden">
          <Link href="/">
            <Image src={neenjaLogo} alt="Neenja" width={100} height={30} priority />
          </Link>
          <button
            onClick={() => setMobileOpen((p) => !p)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e8ecda] bg-white text-[#1a2208] shadow-sm"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-[#e8ecda] bg-white lg:hidden">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-4">
            <div className="flex flex-col gap-0.5">
              {[...NAV_LINKS, { label: "Practice", href: "#" }, { label: "Resources", href: "#" }].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-12 items-center rounded-[12px] px-4 text-[15px] font-semibold text-[#1a2208] transition hover:bg-[#f4f8e8] hover:text-[#90B200]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-3 border-t border-[#e8ecda] pt-3">
                <Link
                  href="#"
                  className="flex h-[42px] items-center justify-center rounded-full bg-[#90B200] text-[14px] font-bold text-white shadow-[0_4px_16px_rgba(144,178,0,0.3)] transition hover:opacity-90"
                >
                  Get started for free!
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
