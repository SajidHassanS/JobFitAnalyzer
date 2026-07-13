import Link from "next/link";
import Image from "next/image";
import { Facebook, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import neenjaLogo from "@/public/logos/neenja-mark.png";

const FOOTER_LINKS = {
  Product: [
    { label: "Desktop Assistant", href: "#" },
    { label: "Web App",           href: "#" },
    { label: "Pricing",           href: "#" },
    { label: "Changelog",         href: "#" },
  ],
  Practice: [
    { label: "Mock Interview",    href: "#" },
    { label: "Interview Coach",   href: "#" },
    { label: "CV Library",        href: "#" },
  ],
  Resources: [
    { label: "Tutorials",         href: "#" },
    { label: "Blog",              href: "#" },
    { label: "Support",           href: "#" },
    { label: "Free Tools",        href: "#" },
  ],
  Company: [
    { label: "About",             href: "#" },
    { label: "Careers",           href: "#" },
    { label: "Privacy Policy",    href: "#" },
    { label: "Terms of Service",  href: "#" },
  ],
};

const SOCIALS = [
  { Icon: Twitter,   href: "#", label: "Twitter" },
  { Icon: Linkedin,  href: "#", label: "LinkedIn" },
  { Icon: Instagram, href: "#", label: "Instagram" },
  { Icon: Youtube,   href: "#", label: "YouTube" },
  { Icon: Facebook,  href: "#", label: "Facebook" },
];

export function Footer() {
  return (
    <footer className="bg-[#1a2208] text-white">
      {/* Top green wave */}
      <div className="bg-[#f5f7fa]">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="block h-[60px] w-full md:h-[80px]">
          <path d="M0,80 C210,30 530,10 720,10 C910,10 1230,30 1440,80 L1440,80 L0,80 Z" fill="#1a2208" />
        </svg>
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-4 pb-10 md:px-6">
        {/* Main grid */}
        <div className="grid grid-cols-2 gap-8 pt-4 md:grid-cols-5 md:pt-8">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Image src={neenjaLogo} alt="Neenja" width={100} height={38} className="mb-4 brightness-0 invert" />
            <p className="text-[13px] leading-relaxed text-white/60">
              Your AI-powered interview coach. Prepare smarter, interview better.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {SOCIALS.map(({ Icon, href, label }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/50 transition hover:border-[#90B200] hover:text-[#90B200]"
                >
                  <Icon className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section}>
              <p className="mb-4 text-[12px] font-bold uppercase tracking-widest text-white/40">
                {section}
              </p>
              <ul className="flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[13px] text-white/60 transition hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 md:flex-row">
          <p className="text-[12px] text-white/40">
            © {new Date().getFullYear()} Neenja. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="#" className="text-[12px] text-white/40 hover:text-white transition">Privacy</Link>
            <Link href="#" className="text-[12px] text-white/40 hover:text-white transition">Terms</Link>
            <Link href="#" className="text-[12px] text-white/40 hover:text-white transition">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
