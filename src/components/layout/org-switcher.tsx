"use client";

import { useTranslations } from "next-intl";
import { ChevronsUpDown } from "lucide-react";
import { useOrgStore } from "@/lib/stores/org-store";
import { useOrgGuard } from "@/lib/hooks/use-org-guard";
import { useOrg } from "@/lib/hooks/use-org";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { OrgPlaceholder } from "@/components/shared/org-placeholder";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

export function OrgSwitcher() {
  const t = useTranslations();
  const { organizations, currentOrg } = useOrgStore();
  const { switchOrg } = useOrg();
  const { role } = useOrgGuard();

  const orgName = currentOrg?.short_name ?? currentOrg?.full_name ?? "…";
  const roleLabelMap: Record<string, string> = {
    admin: t("members.role.admin"),
    editor: t("members.role.editor"),
    viewer: t("members.role.viewer"),
  };
  const roleLabel = role ? (roleLabelMap[role] ?? role) : null;

  const hasMultipleOrgs = organizations.length > 1;

  const content = (
    <div className="flex min-w-0 w-full items-center gap-3">
      {currentOrg?.photo?.medium_url ? (
        <Avatar className="size-10 shrink-0 rounded-lg">
          <AvatarImage src={currentOrg.photo.medium_url} alt={orgName} />
        </Avatar>
      ) : (
        <OrgPlaceholder className="size-10 shrink-0 rounded-lg" />
      )}
      <div className="min-w-0 flex-1 text-left">
        <p
          title={orgName}
          className="line-clamp-2 wrap-anywhere text-sm leading-snug font-medium text-foreground"
        >
          {orgName}
        </p>
        {roleLabel && <p className="mt-1 text-xs text-muted-foreground">{roleLabel}</p>}
      </div>
      {hasMultipleOrgs && <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />}
    </div>
  );

  if (!hasMultipleOrgs) {
    return (
      <div className="border-b p-4">
        <div className="rounded-md px-2 py-1.5">{content}</div>
      </div>
    );
  }

  return (
    <div className="border-b p-4">
      <DropdownMenu>
        <DropdownMenuTrigger className="flex w-full rounded-md px-2 py-1.5 hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors">
          {content}
        </DropdownMenuTrigger>
        <DropdownMenuContent side="bottom" align="start" className="w-60">
          {organizations.map((org) => {
            const isActive = org.id === currentOrg?.id;
            return (
              <DropdownMenuItem
                key={org.id}
                className={isActive ? "bg-muted" : undefined}
                onClick={() => switchOrg(org.id)}
              >
                {org.short_name || org.full_name || org.inn}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
