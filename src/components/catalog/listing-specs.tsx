import { useTranslations } from "next-intl";

interface ListingSpecsProps {
  specifications: Record<string, string> | null;
}

export function ListingSpecs({ specifications }: ListingSpecsProps) {
  const t = useTranslations();
  if (!specifications || Object.keys(specifications).length === 0) {
    return null;
  }

  return (
    <section>
      <h2 className="section-title mb-4">{t("listing.specifications")}</h2>
      <table className="w-full table-fixed text-sm wrap-anywhere">
        <tbody>
          {Object.entries(specifications).map(([key, value]) => (
            <tr key={key} className="border-b last:border-0">
              <td className="py-3 pr-4 text-muted-foreground">{key}</td>
              <td className="py-3 font-medium">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
