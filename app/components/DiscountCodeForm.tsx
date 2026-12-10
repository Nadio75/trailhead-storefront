import { useState } from "react";

import { useCart, useCartForm } from "~/lib/cart";
import { getDiscountStatus } from "~/lib/discount-status";

export function DiscountCodeForm() {
  const { formProps, register } = useCartForm();
  const discountCodes = useCart((state) => state.data.discountCodes);
  const pendingCodes = useCart((state) => state.pending.discountCodes);
  const [code, setCode] = useState("");

  const status = getDiscountStatus(code, discountCodes, pendingCodes);

  return (
    <section className="border-border border-t p-4" aria-label="Discount codes">
      <h3 className="text-on-surface text-sm font-medium">Discount code</h3>

      <form {...formProps()} className="mt-3 flex gap-2">
        <input
          name="discountCode"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Enter discount code"
          aria-label="Discount code"
          className="border-border bg-surface text-on-surface min-w-0 flex-1 rounded border px-3 py-2 text-sm"
        />
        <button
          type="submit"
          {...register("discount-apply")}
          disabled={!code.trim() || pendingCodes.size > 0}
          className="button-primary rounded px-4 py-2 text-sm disabled:opacity-50"
        >
          Apply
        </button>
      </form>

      {code.trim() && (
        <p className="mt-2 text-sm" role="status" aria-live="polite">
          {status === "checking"
            ? "Checking with Shopify…"
            : status === "applied"
              ? "Discount applied."
              : "This code has not been confirmed as applicable."}
        </p>
      )}

      {discountCodes.map((discount) => (
        <div key={discount.code} className="mt-3 flex items-center justify-between gap-3">
          <div className="text-sm">
            <span className="text-on-surface font-medium">{discount.code}</span>
            <span className="text-on-surface-secondary ml-2">
              {getDiscountStatus(discount.code, discountCodes, pendingCodes) === "checking"
                ? "Checking…"
                : discount.applicable
                  ? "Applied"
                  : "Not applicable"}
            </span>
          </div>
          <form {...formProps()}>
            <input
              type="hidden"
              {...register("discountCode", { value: discount.code })}
            />
            <button
              type="submit"
              {...register("discount-remove")}
              className="text-on-surface-secondary hover:text-on-surface text-xs underline"
            >
              Remove
            </button>
          </form>
        </div>
      ))}

      {code.trim().toUpperCase() === "CLUB10" && (
        <p className="text-on-surface-secondary mt-2 text-xs">
          Members&apos; code: confirmed at checkout.
        </p>
      )}
    </section>
  );
}

