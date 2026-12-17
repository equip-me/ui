import Link from "next/link";

export function Brand({ market }: { market: boolean }) {
  return (
    <Link href="/" className="inline-flex w-fit items-center gap-2">
      {market ? (
        <svg aria-hidden viewBox="0 0 36 32" className="size-9 fill-current text-primary">
          <path d="M7 2h29l-4 7H3zm-4 10.5h24l-4 7H0zm0 10.5h29l-4 7H7z" />
        </svg>
      ) : (
        <span className="flex size-7 items-center justify-center rounded bg-primary text-sm font-bold leading-none text-primary-foreground">
          E
        </span>
      )}
      <span
        className={
          market ? "text-[24px] font-bold tracking-[-0.055em]" : "text-sm font-semibold tracking-tight"
        }
      >
        equip me
      </span>
    </Link>
  );
}
