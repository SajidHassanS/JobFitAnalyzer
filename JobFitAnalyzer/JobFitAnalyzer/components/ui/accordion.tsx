"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Accordion — collapsible section used in results screens
// ---------------------------------------------------------------------------

export interface AccordionItemProps {
  id: string;
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  /** Controlled open state (overrides defaultOpen) */
  isOpen?: boolean;
  onToggle?: (id: string, isOpen: boolean) => void;
}

export function AccordionItem({
  id,
  title,
  children,
  defaultOpen = false,
  isOpen: controlledIsOpen,
  onToggle,
}: AccordionItemProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalOpen;

  function handleToggle() {
    const next = !isOpen;
    if (controlledIsOpen === undefined) {
      setInternalOpen(next);
    }
    onToggle?.(id, next);
  }

  return (
    <div className="rounded-[16px] border border-[#edf0e8] bg-white shadow-sm overflow-hidden transition-shadow hover:shadow-card">
      <button
        type="button"
        onClick={handleToggle}
        className="flex w-full items-center justify-between px-6 py-5 text-left transition-colors hover:bg-[#fafbf7]"
        aria-expanded={isOpen}
        aria-controls={`accordion-content-${id}`}
        id={`accordion-trigger-${id}`}
      >
        <span className="text-base font-semibold text-[#1f2740]">{title}</span>
        <ChevronDown
          className={cn(
            "h-5 w-5 text-[#6b7280] shrink-0 transition-transform duration-300",
            isOpen && "rotate-180",
          )}
        />
      </button>
      <div
        id={`accordion-content-${id}`}
        role="region"
        aria-labelledby={`accordion-trigger-${id}`}
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-in-out",
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="px-6 pb-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// AccordionGroup — manages which item is open (optional convenience wrapper)
// ---------------------------------------------------------------------------

export interface AccordionGroupProps {
  children: ReactNode;
}

export function AccordionGroup({ children }: AccordionGroupProps) {
  return <div className="flex flex-col gap-3">{children}</div>;
}
