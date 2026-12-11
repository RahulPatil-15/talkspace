import { BRAND } from "../lib/brand";

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <img src="/logo.svg" alt="" className="size-8" />
      {BRAND.name}
    </span>
  );
}
