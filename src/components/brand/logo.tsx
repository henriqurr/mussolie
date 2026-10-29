import Image from "next/image";
import bordo from "../../../public/brand/mussoi-bordo.png";
import black from "../../../public/brand/mussoi-black.png";
import white from "../../../public/brand/mussoi-white.png";
import { cn } from "@/lib/utils";

const sources = { bordo, black, white } as const;

export function Logo({
  variant = "bordo",
  className,
  eager,
}: {
  variant?: keyof typeof sources;
  className?: string;
  eager?: boolean;
}) {
  return (
    <Image
      src={sources[variant]}
      alt="Mussoi"
      loading={eager ? "eager" : undefined}
      fetchPriority={eager ? "high" : undefined}
      sizes="240px"
      className={cn("h-auto w-36 md:w-44", className)}
    />
  );
}
