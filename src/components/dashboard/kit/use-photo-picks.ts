"use client";

import { useRef, useState } from "react";

export type PickedPhoto = { id: string; url: string; file: File };

/**
 * Photos picked from the device, as local preview URLs: up to `max`, the
 * same file never twice. Hands back a ref for a hidden <input type=file>
 * and helpers to open it, add (from the input or a drop), remove and clear.
 * Removing and clearing free the previews' memory.
 */
export function usePhotoPicks(max = 6) {
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const input = useRef<HTMLInputElement>(null);

  const add = (files: FileList | null) => {
    if (!files) return;
    setPhotos((ps) => {
      const have = new Set(ps.map((p) => p.id));
      const next = Array.from(files)
        .filter((f) => f.type.startsWith("image/"))
        .map((f) => ({ id: `${f.name}-${f.size}-${f.lastModified}`, file: f }))
        .filter((x) => !have.has(x.id))
        .slice(0, Math.max(0, max - ps.length))
        .map((x) => ({ ...x, url: URL.createObjectURL(x.file) }));
      return [...ps, ...next];
    });
  };

  const remove = (id: string) =>
    setPhotos((ps) => {
      const gone = ps.find((p) => p.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return ps.filter((p) => p.id !== id);
    });

  const clear = () =>
    setPhotos((ps) => {
      ps.forEach((p) => URL.revokeObjectURL(p.url));
      return [];
    });

  return {
    photos,
    add,
    remove,
    clear,
    full: photos.length >= max,
    /** For the hidden file input. */
    input,
    /** Open the device's photo picker. */
    open: () => input.current?.click(),
    /** Props for the hidden file input. */
    inputProps: {
      ref: input,
      type: "file" as const,
      accept: "image/*",
      multiple: true,
      hidden: true,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        add(e.target.files);
        e.target.value = "";
      },
    },
  };
}
