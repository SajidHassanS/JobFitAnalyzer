"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ClipboardCheck, ExternalLink, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Sidebar — left navigation panel for inner pages
// ---------------------------------------------------------------------------

const NAV_ITEMS = [
  {
    label: "Job Fit Analyzer",
    href: "/",
    icon: BarChart3,
    matchPaths: ["/", "/results"],
  },
  {
    label: "Skill Verification",
    href: "/assessment",
    icon: ClipboardCheck,
    matchPaths: ["/assessment"],
  },
];

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  function isActive(matchPaths: string[]): boolean {
    return matchPaths.some(
      (p) => pathname === p || pathname.startsWith(p + "/"),
    );
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 flex h-full w-[240px] flex-col border-r border-[#edf0e8] bg-white transition-transform duration-300 lg:sticky lg:top-[80px] lg:z-10 lg:h-[calc(100vh-80px)] lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Mobile close button */}
        <div className="flex items-center justify-end p-3 lg:hidden">
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#6b7280] hover:bg-[#f5f8ed]"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Top link */}
        <div className="px-4 pt-4 pb-2 lg:pt-6">
          <Link
            href="#"
            className="flex items-center justify-center gap-2 rounded-full border border-[#edf0e8] px-4 py-2.5 text-sm font-medium text-[#1f2740] transition-colors hover:bg-[#f5f8ed]"
            onClick={onClose}
          >
            Go to free tools list
            <ExternalLink className="h-3.5 w-3.5 text-[#6b7280]" />
          </Link>
        </div>

        {/* Nav items */}
        <nav className="flex flex-col gap-1 px-3 py-4" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.matchPaths);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-[12px] px-4 py-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#f5f8ed] text-[#90B200] border-l-[3px] border-[#90B200]"
                    : "text-[#6b7280] hover:bg-[#fafbf7] hover:text-[#1f2740]",
                )}
                aria-current={active ? "page" : undefined}
              >
                <item.icon className="h-4.5 w-4.5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
