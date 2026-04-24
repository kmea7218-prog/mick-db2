import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  variant?: "full" | "compact";
  tone?: "light" | "dark";
}

/**
 * Logo treatment: we downweight the cartoon UFO mark and let the wordmark lead.
 * This is the compromise for "professional medical SaaS" while keeping brand continuity.
 * The UFO is a small badge on the side, not the hero.
 */
export function Logo({ className, variant = "full", tone = "light" }: LogoProps) {
  const text = tone === "light" ? "text-white" : "text-ink-900";
  const sub = tone === "light" ? "text-ink-300" : "text-ink-500";

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <MickMark className="h-9 w-9 shrink-0" />
      {variant === "full" && (
        <div className="leading-tight">
          <div className={cn("font-display text-[17px] tracking-tight", text)}>
            Mick <span className="italic font-normal">Dairy Cow</span>
          </div>
          <div className={cn("text-[10px] font-medium tracking-[0.18em] uppercase", sub)}>
            Veterinary Clinic · 米克乳牛專科診所
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Minimal vector interpretation of the UFO-beaming-cow mark.
 * Kept abstract & geometric so it reads "professional" rather than "cartoon".
 */
function MickMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Mick Clinic"
    >
      {/* outer ring */}
      <circle cx="20" cy="20" r="19" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
      {/* UFO disc */}
      <ellipse cx="20" cy="12" rx="9" ry="2.5" fill="#7c3aed" />
      <path d="M12 11.5 Q20 4 28 11.5" stroke="#c29eff" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* cross on dome */}
      <rect x="19.3" y="7" width="1.4" height="4" fill="white" />
      <rect x="18" y="8.3" width="4" height="1.4" fill="white" />
      {/* beam */}
      <path d="M13 14 L16 28 L24 28 L27 14 Z" fill="#8b4dff" fillOpacity="0.25" />
      {/* cow silhouette in beam (abstracted) */}
      <rect x="17" y="19" width="6" height="4" rx="0.5" fill="#0B1628" />
      <rect x="17.5" y="23" width="1" height="2" fill="#0B1628" />
      <rect x="22" y="23" width="1" height="2" fill="#0B1628" />
    </svg>
  );
}

export { MickMark };
