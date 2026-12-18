import Link from "next/link";
import { useLocale } from "next-intl";

export function Brand({ onClick }: { onClick?: () => void }) {
  const locale = useLocale();
  return (
    <Link href={`/${locale}`} onClick={onClick} className="inline-flex w-fit items-center gap-2">
      <svg aria-hidden viewBox="0 0 36 32" className="size-9 fill-current text-primary">
        <path d="M7 2h29l-4 7H3zm-4 10.5h24l-4 7H0zm0 10.5h29l-4 7H7z" />
      </svg>
      <span className="text-[24px] font-bold tracking-[-0.055em]">equip me</span>
    </Link>
  );
}
