"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CALCULATOR_TOOLS } from "@/data/tools";
import { ToolIcon } from "@/components/shared/ToolIcon";
import { Logo } from "./Logo";

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  function closeMenus() {
    setMobileOpen(false);
    setToolsOpen(false);
  }

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setToolsOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setToolsOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href.replace(/\/$/, ""));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden md:flex md:items-center md:gap-1">
          <Link
            href="/"
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive("/")
                ? "bg-[#EFF6FF] text-[#2563EB]"
                : "text-[#172033] hover:bg-[#F8FAFC] hover:text-[#163A5F]"
            }`}
          >
            Home
          </Link>

          <Link
            href="/business-days-calculator/"
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive("/business-days-calculator/")
                ? "bg-[#EFF6FF] text-[#2563EB]"
                : "text-[#172033] hover:bg-[#F8FAFC] hover:text-[#163A5F]"
            }`}
          >
            Business Day Calculator
          </Link>

          {/* All Tools Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setToolsOpen((prev) => !prev)}
              aria-expanded={toolsOpen}
              aria-haspopup="true"
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                toolsOpen
                  ? "bg-[#F8FAFC] text-[#163A5F]"
                  : "text-[#172033] hover:bg-[#F8FAFC] hover:text-[#163A5F]"
              }`}
            >
              <span>All Tools</span>
              <ChevronDown
                className={`h-4 w-4 text-[#64748B] transition-transform ${
                  toolsOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {toolsOpen && (
              <div
                className="absolute left-0 mt-2 w-80 rounded-xl border border-[#E2E8F0] bg-white p-2 shadow-lg"
                role="menu"
                aria-label="Calculator tools"
              >
                {CALCULATOR_TOOLS.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={tool.href}
                    role="menuitem"
                    onClick={closeMenus}
                    className={`flex items-start gap-3 rounded-lg p-2.5 transition-colors ${
                      isActive(tool.href)
                        ? "bg-[#EFF6FF] text-[#163A5F]"
                        : "hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F1F5F9] text-[#163A5F]">
                      <ToolIcon icon={tool.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-[#172033]">
                        {tool.title}
                      </span>
                      <span className="mt-0.5 block line-clamp-2 text-xs text-[#64748B]">
                        {tool.description}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/about/"
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive("/about/")
                ? "bg-[#EFF6FF] text-[#2563EB]"
                : "text-[#172033] hover:bg-[#F8FAFC] hover:text-[#163A5F]"
            }`}
          >
            About
          </Link>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#172033] hover:bg-[#F8FAFC] md:hidden cursor-pointer"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-[#E2E8F0] bg-white px-4 py-4 md:hidden"
        >
          <div className="space-y-1">
            <Link
              href="/"
              onClick={closeMenus}
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                isActive("/")
                  ? "bg-[#EFF6FF] text-[#2563EB]"
                  : "text-[#172033] hover:bg-[#F8FAFC]"
              }`}
            >
              Home
            </Link>
            <Link
              href="/business-days-calculator/"
              onClick={closeMenus}
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                isActive("/business-days-calculator/")
                  ? "bg-[#EFF6FF] text-[#2563EB]"
                  : "text-[#172033] hover:bg-[#F8FAFC]"
              }`}
            >
              Business Day Calculator
            </Link>
          </div>

          <div className="mt-3 border-t border-[#E2E8F0] pt-3">
            <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              All Tools
            </p>
            <div className="space-y-1">
              {CALCULATOR_TOOLS.map((tool) => (
                <Link
                  key={tool.slug}
                  href={tool.href}
                  onClick={closeMenus}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive(tool.href)
                      ? "bg-[#EFF6FF] text-[#2563EB]"
                      : "text-[#172033] hover:bg-[#F8FAFC]"
                  }`}
                >
                  <ToolIcon icon={tool.icon} className="h-4 w-4 text-[#163A5F]" />
                  <span>{tool.title}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-3 border-t border-[#E2E8F0] pt-3">
            <Link
              href="/about/"
              onClick={closeMenus}
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                isActive("/about/")
                  ? "bg-[#EFF6FF] text-[#2563EB]"
                  : "text-[#172033] hover:bg-[#F8FAFC]"
              }`}
            >
              About
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
