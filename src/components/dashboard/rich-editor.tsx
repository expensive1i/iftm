"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import { useEffect, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/*
 * A small "what you see is what you get" editor for posts (Tiptap). Just
 * the basics, in a slim toolbar above the text: bold, italic, underline,
 * bulleted and numbered lists, and a quote; web links turn into links as
 * you type. Ctrl/⌘ + B, I and U work too. The text is kept as clean HTML
 * (only these formats get through), and "" when empty.
 */

export function RichEditor({
  value,
  onChange,
  placeholder,
  focus,
  className,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder: string;
  /** Change this (e.g. when the window opens) to put the cursor in. */
  focus?: unknown;
  className?: string;
}) {
  const editor = useEditor({
    // Rendered in the browser only, so the page's HTML always matches.
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    editorProps: {
      attributes: {
        "aria-label": "Write a post",
        class: cn("ftm-rich outline-none", className),
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });

  // Which formats are on where the cursor is, for the toolbar.
  const on = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: !!e?.isActive("bold"),
      italic: !!e?.isActive("italic"),
      underline: !!e?.isActive("underline"),
      bullet: !!e?.isActive("bulletList"),
      ordered: !!e?.isActive("orderedList"),
      quote: !!e?.isActive("blockquote"),
    }),
  });

  // Cleared from outside (after posting): empty the editor too.
  useEffect(() => {
    if (editor && value === "" && !editor.isEmpty)
      editor.commands.clearContent();
  }, [editor, value]);

  useEffect(() => {
    if (!editor || focus === undefined || focus === false) return;
    // Once the window has opened (it animates in and stops being inert),
    // put the cursor at the end of the text. Try again shortly if the
    // browser didn't move focus yet, so typing straight away always lands.
    const place = () => {
      editor.view.dom.focus({ preventScroll: true });
      editor.commands.focus("end");
    };
    const t1 = window.setTimeout(place, 80);
    const t2 = window.setTimeout(() => {
      if (!editor.view.hasFocus()) place();
    }, 320);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [editor, focus]);

  const run = (fn: () => void) => () => {
    fn();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        role="toolbar"
        aria-label="Formatting"
        className="mt-3 flex items-center gap-0.5 px-3 sm:mt-4 sm:px-5"
      >
        <Tool
          label="Bold (Ctrl B)"
          on={on?.bold}
          onClick={run(() => editor?.chain().focus().toggleBold().run())}
        >
          <span className="font-bold">B</span>
        </Tool>
        <Tool
          label="Italic (Ctrl I)"
          on={on?.italic}
          onClick={run(() => editor?.chain().focus().toggleItalic().run())}
        >
          <span className="font-serif italic">I</span>
        </Tool>
        <Tool
          label="Underline (Ctrl U)"
          on={on?.underline}
          onClick={run(() => editor?.chain().focus().toggleUnderline().run())}
        >
          <span className="underline underline-offset-2">U</span>
        </Tool>
        <span className="mx-1 h-5 w-px bg-(--line)" aria-hidden />
        <Tool
          label="Bulleted list"
          on={on?.bullet}
          onClick={run(() => editor?.chain().focus().toggleBulletList().run())}
        >
          <Glyph d="M9 6.5h10M9 12h10M9 17.5h10" dots />
        </Tool>
        <Tool
          label="Numbered list"
          on={on?.ordered}
          onClick={run(() => editor?.chain().focus().toggleOrderedList().run())}
        >
          <Glyph d="M10 6.5h9M10 12h9M10 17.5h9M4.5 5.5h1v3M4 12c.4-.6 1.8-.6 1.8.3 0 .7-1.8 1.2-1.8 1.9h2M4 16.2h1.8l-1 1.2c.7 0 1.1.4 1.1.9s-.5.9-1.1.9H4" />
        </Tool>
        <Tool
          label="Quote"
          on={on?.quote}
          onClick={run(() => editor?.chain().focus().toggleBlockquote().run())}
        >
          <Glyph d="M7.5 10.5c-1.7 0-2.5 1-2.5 2.3s1 2.2 2.2 2.2c1.4 0 2.3-1 2.3-2.6 0-2.4-1.5-4.2-3.6-4.9M16 10.5c-1.7 0-2.5 1-2.5 2.3s1 2.2 2.2 2.2c1.4 0 2.3-1 2.3-2.6 0-2.4-1.5-4.2-3.6-4.9" />
        </Tool>
      </div>
      <EditorContent
        editor={editor}
        className="min-h-40 flex-1 overflow-y-auto px-4 pt-2 pb-3 sm:min-h-56 sm:px-6 [&>div]:min-h-full"
      />
    </div>
  );
}

function Tool({
  label,
  on,
  onClick,
  children,
}: {
  label: string;
  on?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      // Keep the text selection while clicking the toolbar.
      onMouseDown={(e) => e.preventDefault()}
      aria-label={label}
      aria-pressed={!!on}
      title={label}
      className={cn(
        "grid size-8 place-items-center rounded-md text-sm transition-colors",
        on
          ? "bg-(--tint) text-primary"
          : "text-foreground/65 hover:bg-(--hover) hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

/** A small drawn toolbar icon (rounded strokes, like our other icons). */
function Glyph({ d, dots }: { d: string; dots?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-[1.125rem]"
    >
      <path d={d} />
      {dots && (
        <g fill="currentColor" stroke="none">
          <circle cx="5" cy="6.5" r="1.2" />
          <circle cx="5" cy="12" r="1.2" />
          <circle cx="5" cy="17.5" r="1.2" />
        </g>
      )}
    </svg>
  );
}
