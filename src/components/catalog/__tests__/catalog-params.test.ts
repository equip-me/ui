import type { CatalogFilters } from "@/lib/validators/listing";
import { describe, expect, it } from "vitest";
import { filterQuery, readFilters, requestParams } from "../catalog-params";

describe("catalog links", () => {
  it("round-trips the search, bounds, sort, services and repeated categories", () => {
    const input: CatalogFilters = {
      search: "станок ЧПУ & робот + 5",
      category_ids: ["aaa", "bbb"],
      price_min: 0,
      price_max: 1234.5,
      order_by: "-price",
      delivery: true,
      with_operator: true,
      on_owner_site: true,
      installation: true,
      setup: true,
    };
    const params = new URLSearchParams(filterQuery(input));
    expect(params.getAll("category_id")).toEqual(["aaa", "bbb"]);
    expect(readFilters(params)).toEqual(input);
    const { category_ids, ...other } = input;
    expect(requestParams(input)).toEqual({ ...other, category_id: category_ids });
  });

  it("omits disabled filters and keeps zero as a valid bound", () => {
    expect(filterQuery({ search: "", delivery: false, category_ids: [], price_min: 0 })).toBe("price_min=0");
    expect(readFilters(new URLSearchParams("delivery=false&category_id=&search="))).toEqual({});
  });

  it("treats unsupported sort keys and invalid prices as invalid links", () => {
    for (const query of ["price_max=-1", "price_min=abc", "order_by=bogus"]) {
      expect(readFilters(new URLSearchParams(query))).toEqual({});
    }
  });
});
