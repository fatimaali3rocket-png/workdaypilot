import Link from "next/link";

interface LogoProps {
  className?: string;
}

export function Logo({ className = "" }: LogoProps) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 text-[#163A5F] font-semibold tracking-tight focus-visible:rounded-md ${className}`}
      aria-label="WorkdayPilot Home"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#163A5F] text-white shadow-xs">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="4"
            width="18"
            height="17"
            rx="3"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path d="M3 9H21" stroke="currentColor" strokeWidth="2" />
          <path d="M8 2V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M16 2V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M8.5 14.5L11 17L16 12"
            stroke="#14B8A6"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-lg font-bold tracking-tight text-[#163A5F]">
        Workday<span className="text-[#2563EB]">Pilot</span>
      </span>
    </Link>
  );
}
