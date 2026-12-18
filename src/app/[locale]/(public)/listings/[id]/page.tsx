import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EquipmentDetail } from "@/components/catalog/equipment-detail";
import { listingsApi } from "@/lib/api/listings";
import { organizationsApi } from "@/lib/api/organizations";
import { OrderForm } from "@/components/catalog/order-form";
import { OrgPlaceholder } from "@/components/shared/org-placeholder";

interface PageProps {
  params: Promise<{ id: string; locale: string }>;
}

export default async function ListingDetailPage({ params }: PageProps) {
  const { id } = await params;
  const t = await getTranslations();

  let listing;
  try {
    listing = await listingsApi.get(id);
  } catch {
    notFound();
  }

  let organization = null;
  try {
    organization = await organizationsApi.get(listing.organization_id);
  } catch {
    // optional — don't fail page
  }

  const name = organization?.short_name || organization?.full_name || organization?.inn;
  return (
    <div className="market-container pt-6 pb-14">
      <EquipmentDetail
        listing={listing}
        booking={<OrderForm listingId={listing.id} pricePerDay={listing.price} />}
        owner={
          organization &&
          name && (
            <Link
              href={`/organizations/${organization.id}`}
              className="group flex items-center gap-4 rounded-xl border p-5 hover:border-primary/50"
            >
              {organization.photo?.small_url ? (
                <Image
                  src={organization.photo.small_url}
                  width={48}
                  height={48}
                  alt=""
                  unoptimized
                  className="size-12 rounded-lg object-contain"
                />
              ) : (
                <OrgPlaceholder className="size-12 rounded-lg" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold wrap-anywhere group-hover:text-primary">{name}</p>
                {organization.status === "verified" && (
                  <p className="text-sm text-muted-foreground">{t("org.verified")}</p>
                )}
              </div>
              <ChevronRight size={18} className="text-muted-foreground group-hover:text-primary" />
            </Link>
          )
        }
      />
    </div>
  );
}
