import { useTranslations } from "next-intl";
import { MapPin, Settings, Truck, User, Wrench } from "lucide-react";
import type { ListingRead } from "@/types/listing";
import { formatCost } from "@/lib/utils";
import { BackButton } from "@/components/shared/back-button";
import { ListingDescription } from "./listing-description";
import { ListingSpecs } from "./listing-specs";
import { MediaCarousel } from "./media-carousel";
import { services } from "./catalog-params";

const icons = {
  delivery: Truck,
  with_operator: User,
  on_owner_site: MapPin,
  installation: Wrench,
  setup: Settings,
};

interface EquipmentDetailProps {
  listing: ListingRead;
  actions?: React.ReactNode;
  booking?: React.ReactNode;
  owner?: React.ReactNode;
}

export function EquipmentDetail({ listing, actions, booking, owner }: EquipmentDetailProps) {
  const t = useTranslations();
  const available = services.filter(([key]) => listing[key]);
  return (
    <article>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 empty:hidden">
        <BackButton />
        {actions}
      </div>
      <p className="mb-2 text-sm text-muted-foreground">{listing.category.name}</p>
      <h1 className="page-title mb-6 sm:mb-8">{listing.name}</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(352px,1fr)] lg:gap-9">
        <div className="min-w-0">
          <MediaCarousel photos={listing.photos} videos={listing.videos} />
        </div>
        <aside className="min-w-0 space-y-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="panel space-y-5">
            <p className="text-[30px] font-semibold leading-tight tracking-tight">
              {formatCost(listing.price)} ₽{" "}
              <span className="text-base font-normal tracking-normal text-muted-foreground">
                {t("market.daily")}
              </span>
            </p>
            {available.length > 0 && (
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {available.map(([key, label]) => {
                  const Icon = icons[key];
                  return (
                    <li key={key} className="flex items-center gap-2">
                      <Icon size={16} className="text-primary" />
                      {t(label)}
                    </li>
                  );
                })}
              </ul>
            )}
            {booking && <div className="border-t pt-5">{booking}</div>}
          </div>
          {owner}
        </aside>
        <div className="min-w-0 space-y-7 lg:col-start-1">
          <ListingDescription description={listing.description} />
          <ListingSpecs specifications={listing.specifications} />
        </div>
      </div>
    </article>
  );
}
