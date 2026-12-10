import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Youtube } from './YoutubeExtension';
import { Iframe } from './IframeExtension';
import { Instagram } from './InstagramExtension';
import Placeholder from '@tiptap/extension-placeholder';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { TOOLBAR_BUTTONS, TOOLBAR_ACTIONS, HISTORY_BUTTONS } from './toolbarConfig';
import { decodeEscapedHtmlIfPresent, hasHtmlTags, hasKnownHtmlTags } from '@/utils/textUtils';
import { sanitizeHtml } from '@/utils/htmlSanitizer';

const normalizeEditorContent = (value: string): string => {
  if (!value) return '';
  const decoded = decodeEscapedHtmlIfPresent(value);
  if (hasHtmlTags(decoded)) return decoded;
  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  return decoded
    .split(/\n+/)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');
};

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const RichTextEditorComponent = ({ value, onChange, placeholder }: RichTextEditorProps) => {
  const editorRef = React.useRef<ReturnType<typeof useEditor>>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-primary underline',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto rounded-lg',
        },
      }),
      Youtube,
      Iframe,
      Instagram,
      Placeholder.configure({
        placeholder: placeholder || 'Escreva o conteúdo do post...',
      }),
    ],
    content: normalizeEditorContent(value),
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[300px] p-4',
      },
      handlePaste: (view, event) => {
        if (view.state.selection.$from.parent.type.name === 'codeBlock') {
          return false;
        }
        const plainText = event.clipboardData?.getData('text/plain') || '';
        if (plainText && hasKnownHtmlTags(plainText)) {
          event.preventDefault();
          const cleanHtml = sanitizeHtml(plainText);
          editorRef.current?.chain().focus().insertContent(cleanHtml).run();
          return true;
        }
        return false;
      },
    },
  });

  editorRef.current = editor;

  React.useEffect(() => {
    if (!editor || editor.isFocused) return;
    const normalized = normalizeEditorContent(value);
    if (normalized !== editor.getHTML()) {
      editor.commands.setContent(normalized, { emitUpdate: false });
    }
  }, [editor, value]);

  if (!editor) {
    return null;
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="bg-muted border-b p-2 flex flex-wrap gap-1">
        {TOOLBAR_BUTTONS.map((button) => {
          const Icon = button.icon;
          return (
            <Button
              key={button.title}
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => button.action(editor)}
              className={cn(button.isActive?.(editor) && 'bg-accent')}
              title={button.title}
            >
              <Icon className="h-4 w-4" />
            </Button>
          );
        })}
        
        {TOOLBAR_ACTIONS.map((button) => {
          const Icon = button.icon;
          return (
            <Button
              key={button.title}
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => button.action(editor)}
              className={cn(button.isActive?.(editor) && 'bg-accent')}
              title={button.title}
            >
              <Icon className="h-4 w-4" />
            </Button>
          );
        })}

        <div className="flex-1" />

        {HISTORY_BUTTONS.map((button) => {
          const Icon = button.icon;
          return (
            <Button
              key={button.title}
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => button.action(editor)}
              disabled={button.disabled?.(editor)}
              title={button.title}
            >
              <Icon className="h-4 w-4" />
            </Button>
          );
        })}
      </div>
      <EditorContent editor={editor} className="bg-background" />
    </div>
  );
};

export const RichTextEditor = React.memo(RichTextEditorComponent);
