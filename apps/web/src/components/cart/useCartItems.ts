import { useQueries, useQuery } from "@tanstack/react-query";
import { isDesignLine, useCart } from "../../lib/cart";
import { printAreasQuery } from "../../lib/printAreas";
import { findDesignPrice, pricesQuery } from "../../lib/prices";
import { savedDesignQuery } from "../../lib/savedDesigns";
import { shopShirtsQuery } from "../../lib/shirts";
import { findSavedProblem } from "../create/finishDesign";
import { findCartProblem } from "./findCartProblem";

// Everything in the cart, with its details, its price and what is wrong with it.
// The items are missing while they load.
export function useCartItems() {
  const lines = useCart();
  const designLines = lines.filter(isDesignLine);
  const shirts = useQuery({
    ...shopShirtsQuery,
    enabled: lines.length > designLines.length,
  });
  const printAreas = useQuery({
    ...printAreasQuery,
    enabled: designLines.length > 0,
  });
  const prices = useQuery({
    ...pricesQuery,
    enabled: designLines.length > 0,
  });
  const designs = useQueries({
    queries: designLines.map((line) => savedDesignQuery(line.designId)),
  });

  const items = [];
  for (const line of lines) {
    if (isDesignLine(line)) {
      const saved = designs[designLines.indexOf(line)];
      // A browser that can't open its storage has lost the design too.
      if (!saved || saved.isPending) break;
      if (!printAreas.data || !prices.data) break;
      const design = saved.data ?? null;
      items.push({
        kind: "design" as const,
        line,
        design,
        priceEtb: design
          ? line.quantity * findDesignPrice(prices.data, design.prints)
          : 0,
        problem: design
          ? findSavedProblem(design, printAreas.data)
          : "This device no longer has this design.",
      });
    } else {
      if (!shirts.data) break;
      const shirt = shirts.data.find((shirt) => shirt.id === line.shirtId);
      items.push({
        kind: "shirt" as const,
        line,
        shirt,
        priceEtb: line.quantity * (shirt?.priceEtb ?? 0),
        problem: findCartProblem(line, shirt),
      });
    }
  }

  // Not while it tries again
  const failed = [shirts, printAreas, prices].filter(
    (query) => query.isError && !query.isFetching,
  );

  return {
    isEmpty: lines.length === 0,
    items: items.length === lines.length ? items : undefined,
    isError: failed.length > 0,
    retry: () => {
      for (const query of failed) query.refetch();
    },
  };
}

export type CartItems = NonNullable<ReturnType<typeof useCartItems>["items"]>;
