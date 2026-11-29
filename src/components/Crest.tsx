/* eslint-disable @next/next/no-img-element */
import { BASE_PATH } from "@/lib/env";

/** Brand artwork (presentation/branding → public/brand). Dark-background variants are all-gold, per the
 *  Guild Seal colour collection ("Dark backgrounds"). */
export const BRAND = {
  sigil: `${BASE_PATH}/brand/everbound-sigil.svg`,
  side: `${BASE_PATH}/brand/everbound-side-dark.svg`,
  full: `${BASE_PATH}/brand/everbound-full-dark.svg`,
  fancy: `${BASE_PATH}/brand/everbound-logo-fancy.webp`,
};

/** The Everbound sigil (book, arch and cross). Accepts sizing/positioning classes like an icon. */
export function Crest({ className = "h-10 w-10", glow = false }: { className?: string; glow?: boolean }) {
  const positioned = /\b(absolute|fixed)\b/.test(className);
  return (
    <span className={`${positioned ? "" : "relative "}inline-block ${className}`} aria-hidden="true">
      {glow && <span className="absolute -inset-[12%] rounded-full bg-arcane/15 blur-md" />}
      <img src={BRAND.sigil} alt="" className="relative h-full w-full object-contain drop-shadow-[0_0_10px_rgba(212,170,90,.35)]" />
    </span>
  );
}

/** Site header logo: sigil + EVERBOUND + "The Living Adventurers Guild". */
export function Wordmark({ small = false }: { small?: boolean }) {
  return (
    <img
      src={BRAND.side}
      alt="Everbound: The Living Adventurers Guild"
      className={`${small ? "h-7" : "h-9 sm:h-10"} w-auto max-w-[62vw]`}
    />
  );
}
