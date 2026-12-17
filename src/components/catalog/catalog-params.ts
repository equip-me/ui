import { catalogFiltersSchema, type CatalogFilters } from "@/lib/validators/listing";

export const services = [
  ["delivery", "catalog.delivery"],
  ["with_operator", "catalog.withOperator"],
  ["on_owner_site", "catalog.onOwnerSite"],
  ["installation", "catalog.installation"],
  ["setup", "catalog.setup"],
] as const;

export function readFilters(params: URLSearchParams): CatalogFilters {
  const raw: Record<string, unknown> = {};
  for (const key of ["search", "price_min", "price_max", "order_by"]) {
    if (params.get(key)) raw[key] = params.get(key);
  }
  for (const [key] of services) {
    if (params.get(key) === "true") raw[key] = true;
  }
  const ids = params.getAll("category_id").filter(Boolean);
  if (ids.length) raw.category_ids = ids;
  const result = catalogFiltersSchema.safeParse(raw);
  return result.success ? result.data : {};
}

// URL and API both expect repeated category_id parameters.
export function requestParams({ category_ids, ...filters }: CatalogFilters) {
  return { ...filters, category_id: category_ids };
}

export function filterQuery(filters: CatalogFilters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(requestParams(filters))) {
    if (value === undefined || value === false || value === "") continue;
    for (const item of Array.isArray(value) ? value : [value]) {
      params.append(key, String(item));
    }
  }
  return params.toString();
}
