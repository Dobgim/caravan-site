export const paymentMethods = [
  { id: "card", label: "Debit / Credit Card", note: "Visa or Mastercard", logos: ["/payments/visa.svg", "/payments/mastercard.svg"] },
  { id: "bank", label: "Bank Transfer", note: "Faster Payments to our UK account", logos: ["/payments/bank.svg"] },
  { id: "paypal", label: "PayPal", note: "Pay with your PayPal balance or card", logos: ["/payments/paypal.svg"] },
  { id: "applepay", label: "Apple Pay", note: "Secure payment link sent by email", logos: ["/payments/applepay.svg"] },
  { id: "googlepay", label: "Google Pay", note: "Secure payment link sent by email", logos: ["/payments/googlepay.svg"] },
  { id: "klarna", label: "Klarna", note: "Pay in instalments, subject to status", logos: ["/payments/klarna.svg"] },
] as const;

export type PaymentId = (typeof paymentMethods)[number]["id"];

export function PaymentStrip({ className = "" }: { className?: string }) {
  const logos = ["visa", "mastercard", "paypal", "applepay", "googlepay", "klarna"];
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {logos.map((l) => (
        <span key={l} className="flex h-8 w-12 items-center justify-center rounded-md bg-white px-1.5 shadow-sm">
          <img src={`/payments/${l}.svg`} alt={l} className="max-h-5 max-w-full" />
        </span>
      ))}
    </div>
  );
}
