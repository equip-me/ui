import { useTranslations } from "next-intl";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";

interface ListingDescriptionProps {
  description: string | null;
}

export function ListingDescription({ description }: ListingDescriptionProps) {
  const t = useTranslations();
  if (!description) {
    return null;
  }

  return (
    <section>
      <h2 className="section-title mb-4">{t("listing.description")}</h2>
      <div className="equipment-copy">
        <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{description}</ReactMarkdown>
      </div>
    </section>
  );
}
