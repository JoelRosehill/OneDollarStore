import { formatPrice } from "@/lib/utils";

/** A die-cut paper price tag with a notch and a punched string hole. */
export function PriceTag({
  cents = 99,
  className = "",
}: {
  cents?: number;
  className?: string;
}) {
  return (
    <span
      className={`relative inline-flex select-none items-center bg-paper text-walnut-900 ${className}`}
      style={{
        clipPath:
          "polygon(18% 0, 100% 0, 100% 100%, 18% 100%, 0 50%)",
        paddingLeft: "1.5rem",
        paddingRight: "0.85rem",
        paddingTop: "0.3rem",
        paddingBottom: "0.3rem",
      }}
    >
      {/* punched hole */}
      <span
        aria-hidden="true"
        className="absolute left-[0.55rem] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-walnut-800"
      />
      <span className="font-chalk text-xl font-bold leading-none">
        {formatPrice(cents)}
      </span>
    </span>
  );
}
