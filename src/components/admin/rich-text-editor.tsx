'use client';

import Link from '@tiptap/extension-link';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
} from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

/** Tiptap editor; the HTML is submitted through a hidden input named `name`. */
export function RichTextEditor({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue?: string | null;
}) {
  const [html, setHtml] = useState(defaultValue ?? '');
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: false }),
      Link.configure({ openOnClick: false, autolink: true }),
    ],
    content: defaultValue ?? '',
    editorProps: {
      attributes: {
        class:
          'prose-mussoi min-h-48 max-w-none px-4 py-3 text-sm focus:outline-none',
      },
    },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? '' : editor.getHTML()),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            bold: editor.isActive('bold'),
            italic: editor.isActive('italic'),
            h2: editor.isActive('heading', { level: 2 }),
            h3: editor.isActive('heading', { level: 3 }),
            bullet: editor.isActive('bulletList'),
            ordered: editor.isActive('orderedList'),
            quote: editor.isActive('blockquote'),
            link: editor.isActive('link'),
          }
        : null,
  });

  const tools = editor
    ? [
        {
          label: 'Negrito',
          icon: Bold,
          active: state?.bold,
          run: () => editor.chain().focus().toggleBold().run(),
        },
        {
          label: 'Itálico',
          icon: Italic,
          active: state?.italic,
          run: () => editor.chain().focus().toggleItalic().run(),
        },
        {
          label: 'Título',
          icon: Heading2,
          active: state?.h2,
          run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        },
        {
          label: 'Subtítulo',
          icon: Heading3,
          active: state?.h3,
          run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
        },
        {
          label: 'Lista',
          icon: List,
          active: state?.bullet,
          run: () => editor.chain().focus().toggleBulletList().run(),
        },
        {
          label: 'Lista numerada',
          icon: ListOrdered,
          active: state?.ordered,
          run: () => editor.chain().focus().toggleOrderedList().run(),
        },
        {
          label: 'Citação',
          icon: Quote,
          active: state?.quote,
          run: () => editor.chain().focus().toggleBlockquote().run(),
        },
        {
          label: 'Link',
          icon: Link2,
          active: state?.link,
          run: () => {
            const previous = editor.getAttributes('link').href as
              string | undefined;
            const url = window.prompt(
              'Endereço do link',
              previous ?? 'https://'
            );
            if (url === null) return;
            if (!url) editor.chain().focus().unsetLink().run();
            else
              editor
                .chain()
                .focus()
                .extendMarkRange('link')
                .setLink({ href: url })
                .run();
          },
        },
        {
          label: 'Desfazer',
          icon: Undo2,
          active: false,
          run: () => editor.chain().focus().undo().run(),
        },
        {
          label: 'Refazer',
          icon: Redo2,
          active: false,
          run: () => editor.chain().focus().redo().run(),
        },
      ]
    : [];

  return (
    <div className='overflow-hidden rounded-md border border-line bg-white focus-within:border-espresso'>
      <input type='hidden' name={name} value={html} />
      <div
        className='flex flex-wrap gap-0.5 border-b border-line bg-areia/40 p-1'
        role='toolbar'
        aria-label='Formatação'>
        {tools.map(({ label, icon: Icon, active, run }) => (
          <button
            key={label}
            type='button'
            title={label}
            aria-label={label}
            aria-pressed={active}
            onClick={run}
            className={cn(
              'rounded p-1.5 text-fg-muted hover:bg-white hover:text-fg',
              active && 'bg-white text-fg'
            )}>
            <Icon className='size-4' />
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
