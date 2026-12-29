import Link from "next/link";

const WEB = /(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]'”’])/g;
// A # at the start or after a space, then letters, digits or _.
const TAG = /(?<=^|\s)(#[\p{L}\p{M}\p{N}_]+)/gu;

/**
 * Plain words, with any web addresses in them turned into links. With
 * `tags`, each #hashtag opens its trend page too.
 */
export function Linked({ text, tags }: { text: string; tags?: boolean }) {
  return text.split(WEB).map((x, k) =>
    // The pattern's own part is every second piece.
    k % 2 ? (
      <a
        key={k}
        href={x}
        target="_blank"
        rel="noreferrer noopener nofollow"
        className="font-medium text-(--link) hover:underline"
      >
        {x}
      </a>
    ) : tags ? (
      x.split(TAG).map((y, j) =>
        j % 2 ? (
          <Link
            key={`${k}-${j}`}
            href={`/trends/${encodeURIComponent(y.slice(1))}`}
            className="font-medium text-(--link) hover:underline"
          >
            {y}
          </Link>
        ) : (
          y
        ),
      )
    ) : (
      x
    ),
  );
}
