'use client';

import { useState } from 'react';
import Highlight from '@tiptap/extension-highlight';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { Editor } from '@tiptap/react';
import { MediaPicker } from './MediaPicker';
import type { AdminMedia } from '@/lib/admin-api';

interface RichTextEditorProps {
  /** Read once on mount; the editor owns the content from then on. */
  initialContent: string;
  onChange: (html: string) => void;
}

export function RichTextEditor({
  initialContent,
  onChange,
}: RichTextEditorProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const editor = useEditor({
    // The admin pages are server-rendered first, so the editor must not
    // render during SSR (it would produce a hydration mismatch).
    immediatelyRender: false,
    extensions: [
      // H1 is reserved for the post title, and the API's sanitizer only
      // keeps tags produced by this configuration.
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true },
      }),
      Highlight,
      Image,
      Placeholder.configure({ placeholder: 'Write your article…' }),
    ],
    content: initialContent,
    editorProps: {
      attributes: { class: 'article-content min-h-96 px-4 py-3 outline-none' },
    },
    onUpdate: ({ editor: instance }) => onChange(instance.getHTML()),
  });

  // `editor` is null until the client-side mount completes, so every lookup
  // falls back to inactive.
  const active = useEditorState({
    editor,
    selector: ({ editor: instance }) => ({
      bold: instance?.isActive('bold') ?? false,
      italic: instance?.isActive('italic') ?? false,
      underline: instance?.isActive('underline') ?? false,
      strike: instance?.isActive('strike') ?? false,
      highlight: instance?.isActive('highlight') ?? false,
      h2: instance?.isActive('heading', { level: 2 }) ?? false,
      h3: instance?.isActive('heading', { level: 3 }) ?? false,
      bulletList: instance?.isActive('bulletList') ?? false,
      orderedList: instance?.isActive('orderedList') ?? false,
      blockquote: instance?.isActive('blockquote') ?? false,
      codeBlock: instance?.isActive('codeBlock') ?? false,
      link: instance?.isActive('link') ?? false,
    }),
  });

  if (!editor) {
    return (
      <div className="rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        Loading editor…
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-950">
      <div className="flex flex-wrap gap-1 border-b border-slate-200 p-2 dark:border-slate-800">
        <ToolbarButton
          label="Bold"
          isActive={active?.bold}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
        <ToolbarButton
          label="Italic"
          isActive={active?.italic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
        <ToolbarButton
          label="Underline"
          isActive={active?.underline}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        />
        <ToolbarButton
          label="Strike"
          isActive={active?.strike}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        />
        <ToolbarButton
          label="Highlight"
          isActive={active?.highlight}
          onClick={() => editor.chain().focus().toggleHighlight().run()}
        />

        <ToolbarSeparator />

        <ToolbarButton
          label="H2"
          isActive={active?.h2}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        />
        <ToolbarButton
          label="H3"
          isActive={active?.h3}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
        />

        <ToolbarSeparator />

        <ToolbarButton
          label="Bullets"
          isActive={active?.bulletList}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />
        <ToolbarButton
          label="Numbers"
          isActive={active?.orderedList}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        />
        <ToolbarButton
          label="Quote"
          isActive={active?.blockquote}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        />
        <ToolbarButton
          label="Code"
          isActive={active?.codeBlock}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        />
        <ToolbarButton
          label="Divider"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        />

        <ToolbarSeparator />

        <ToolbarButton
          label="Link"
          isActive={active?.link}
          onClick={() => toggleLink(editor)}
        />
        <ToolbarButton
          label="Image"
          onClick={() => setPickerOpen(true)}
        />

        <ToolbarSeparator />

        <ToolbarButton
          label="Undo"
          onClick={() => editor.chain().focus().undo().run()}
        />
        <ToolbarButton
          label="Redo"
          onClick={() => editor.chain().focus().redo().run()}
        />
      </div>

      <EditorContent editor={editor} />

      {pickerOpen && (
        <MediaPicker
          imagesOnly
          onClose={() => setPickerOpen(false)}
          onSelect={(asset) => insertMediaImage(editor, asset)}
        />
      )}
    </div>
  );
}

function toggleLink(editor: Editor) {
  if (editor.isActive('link')) {
    editor.chain().focus().unsetLink().run();
    return;
  }

  const url = window.prompt('Link URL (https://…)');
  if (!url) {
    return;
  }

  // The API strips anything that is not http/https/mailto, so reject it here
  // to give immediate feedback instead of silently losing the link on save.
  if (!/^(https?:|mailto:)/i.test(url)) {
    window.alert('Only http, https, and mailto links are allowed.');
    return;
  }

  editor.chain().focus().setLink({ href: url }).run();
}

function insertMediaImage(editor: Editor, asset: AdminMedia) {
  editor
    .chain()
    .focus()
    .setImage({ src: asset.url, alt: asset.originalFilename })
    .run();
}

function ToolbarSeparator() {
  return (
    <span className="mx-1 w-px self-stretch bg-slate-200 dark:bg-slate-800" />
  );
}

function ToolbarButton({
  label,
  onClick,
  isActive,
}: {
  label: string;
  onClick: () => void;
  isActive?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive ?? false}
      className={`rounded px-2 py-1 text-xs font-medium transition ${
        isActive
          ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
      }`}
    >
      {label}
    </button>
  );
}
