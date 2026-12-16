import { CloseIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * A picked photo's preview, filling its box, with a round × in the corner
 * to remove it. The box's size and shape come from `className`.
 */
export function PhotoThumb({
  src,
  onRemove,
  className,
}: {
  src: string;
  onRemove: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-(--subtle)",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a local preview of a picked file */}
      <img src={src} alt="" className="size-full object-cover" />
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove photo"
        className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/75"
      >
        <CloseIcon className="size-3.5" />
      </button>
    </div>
  );
}
