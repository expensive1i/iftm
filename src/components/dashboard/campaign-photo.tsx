"use client";

import Image from "next/image";
import { useState } from "react";

import { CampaignsIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * A campaign's photo, filling its box. Without one, or if it won't load, a
 * faint megaphone stands in.
 */
export function CampaignPhoto({
  src,
  sizes,
  iconClass = "size-10",
  priority,
}: {
  src?: string;
  sizes: string;
  iconClass?: string;
  priority?: boolean;
}) {
  // Which photo failed, so a new one gets its own try.
  const [failed, setFailed] = useState<string>();
  if (!src || failed === src)
    return (
      <span aria-hidden className="absolute inset-0 grid place-items-center">
        <CampaignsIcon className={cn("text-foreground/15", iconClass)} />
      </span>
    );
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={src.startsWith("blob:")}
      onError={() => setFailed(src)}
      className="object-cover"
    />
  );
}
