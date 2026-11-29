import type { ReviewFile } from "./ReviewFileRow";

const OPEN_FILE_PATCH = [
    "@@ -1,10 +1,10 @@",
    ' import type { Cart } from "./cart.type";',
    '-import { roundMoney } from "./money";',
    '+import { activeCoupons } from "./coupons";',
    '+import { roundMoney, sumOf } from "./money";',
    " ",
    " export function cartTotal(cart: Cart): number {",
    "-    const subtotal = cart.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);",
    "-    const discount = cart.discount ?? 0;",
    "-    const total = subtotal - discount;",
    "-    return roundMoney(total);",
    "+    const subtotal = sumOf(cart.lines, (line) => line.price * line.quantity);",
    "+    const discount = discountFor(cart, subtotal);",
    "+    return roundMoney(Math.max(subtotal - discount, 0));",
    " }",
    " ",
    "@@ -23,6 +23,15 @@",
    "     return cart.shipping.flatRate;",
    " }",
    " ",
    "+function discountFor(cart: Cart, subtotal: number): number {",
    "+    const coupons = activeCoupons(cart);",
    "+    if (coupons.length === 0) return 0;",
    "+    const discount = sumOf(coupons, (coupon) =>",
    '+        coupon.kind === "percent" ? (subtotal * coupon.value) / 100 : coupon.value,',
    "+    );",
    "+    return Math.min(discount, subtotal);",
    "+}",
    "+",
    " export function taxFor(cart: Cart): number {",
    "     return roundMoney(cartTotal(cart) * cart.taxRate);",
    " }",
].join("\n");

function modifiedFile(
    filename: string,
    additions: number,
    deletions: number,
    patch: string | null = null,
): ReviewFile {
    return {
        filename,
        previousFilename: null,
        status: "modified",
        additions,
        deletions,
        htmlUrl: null,
        patch,
    };
}

export const REVIEW_OPEN_FILE = modifiedFile("apps/web/cart/total.ts", 14, 5, OPEN_FILE_PATCH);

export const REVIEW_FILES: ReviewFile[] = [
    REVIEW_OPEN_FILE,
    modifiedFile("apps/web/cart/coupons.ts", 6, 3),
    modifiedFile("apps/web/cart/total.test.ts", 11, 0),
    modifiedFile("apps/web/cart/coupons.test.ts", 4, 1),
    modifiedFile("apps/web/checkout/Summary.tsx", 4, 2),
    modifiedFile("apps/web/hooks/useCart.ts", 2, 1),
    modifiedFile("apps/web/cart/money.ts", 7, 0),
    modifiedFile("apps/web/cart/money.test.ts", 9, 0),
    modifiedFile("apps/web/cart/cart.type.ts", 3, 1),
    modifiedFile("apps/web/checkout/CouponField.tsx", 5, 3),
    modifiedFile("apps/web/checkout/CouponField.test.tsx", 8, 0),
    modifiedFile("apps/web/checkout/OrderTotals.tsx", 3, 2),
    modifiedFile("apps/web/hooks/useCoupons.ts", 2, 1),
    modifiedFile("apps/server/cart/service.cart.ts", 6, 4),
];
