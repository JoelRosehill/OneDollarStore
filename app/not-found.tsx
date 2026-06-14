import Link from "next/link";
import { Storefront } from "@phosphor-icons/react/dist/ssr";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center px-4 text-center">
      <Storefront size={48} weight="fill" className="text-vermilion-500" />
      <p className="mt-4 font-chalk text-3xl text-sage-500">Out of stock</p>
      <h1 className="font-display text-4xl font-extrabold text-chalk">
        We could not find that shelf
      </h1>
      <p className="mt-2 max-w-sm text-chalk-dim">
        The page you are looking for is not here. It may have sold out or never
        existed.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="sign-btn">
          Back to the store
        </Link>
        <Link href="/tools" className="wood-btn">
          Browse tools
        </Link>
      </div>
    </div>
  );
}
