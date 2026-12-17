import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";

const Button = ({ active, onClick, children, title }) => (
  <button
    type="button"
    title={title}
    onClick={onClick}
    className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
      active
        ? "bg-gold text-brand-950 border-gold"
        : "border-cream/20 text-cream hover:bg-cream/10"
    }`}
  >
    {children}
  </button>
);

export default function RichTextEditor({ value, onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      TextAlign.configure({
        types: ["heading", "paragraph"]
      })
    ],
    content: value || "",
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "min-h-[450px] px-4 py-4 text-sm leading-8 text-gray-900 focus:outline-none"
      }
    }
  });

  useEffect(() => {
    if (!editor) return;

    const currentContent = editor.getHTML();

    if (value !== currentContent) {
      editor.commands.setContent(value || "", {
        emitUpdate: false
      });
    }
  }, [editor, value]);

  if (!editor) return null;

  const setFontSize = (size) => {
    editor.chain().focus().setMark("textStyle", {
      fontSize: size
    }).run();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-cream/20">
      <div className="flex flex-wrap gap-2 border-b border-cream/20 bg-brand-900 p-3">
        <Button
          title="Tebal"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          B
        </Button>

        <Button
          title="Miring"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <i>I</i>
        </Button>

        <Button
          title="Garis bawah"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <u>U</u>
        </Button>

        <select
          title="Ukuran teks"
          defaultValue="16px"
          onChange={(e) => setFontSize(e.target.value)}
          className="rounded-lg border border-cream/20 bg-brand-950 px-2 text-sm text-cream"
        >
          <option value="12px">Kecil</option>
          <option value="16px">Normal</option>
          <option value="20px">Besar</option>
          <option value="24px">Sangat besar</option>
          <option value="30px">Judul</option>
        </select>

        <Button
          title="Paragraf"
          active={editor.isActive("paragraph")}
          onClick={() => editor.chain().focus().setParagraph().run()}
        >
          P
        </Button>

        <Button
          title="Heading 1"
          active={editor.isActive("heading", { level: 1 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
        >
          H1
        </Button>

        <Button
          title="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          H2
        </Button>

        <Button
          title="Heading 3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
        >
          H3
        </Button>

        <Button
          title="Rata kiri"
          active={editor.isActive({ textAlign: "left" })}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
        >
          <span className="inline-block">≡</span>
        </Button>

        <Button
          title="Rata tengah"
          active={editor.isActive({ textAlign: "center" })}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
        >
          ≡
        </Button>

        <Button
          title="Rata kanan"
          active={editor.isActive({ textAlign: "right" })}
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
        >
          ≡
        </Button>

        <Button
          title="Rata kiri-kanan"
          active={editor.isActive({ textAlign: "justify" })}
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
        >
          ☰
        </Button>

        <Button
          title="Daftar bernomor"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          1. List
        </Button>

        <Button
          title="Daftar bullet"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          • List
        </Button>

        <Button
          title="Kutipan"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          Kutipan
        </Button>

        <Button
          title="Batalkan"
          onClick={() => editor.chain().focus().undo().run()}
        >
          ↶
        </Button>

        <Button
          title="Ulangi"
          onClick={() => editor.chain().focus().redo().run()}
        >
          ↷
        </Button>
      </div>

      <div className="bg-white">
        <EditorContent editor={editor} />
      </div>

      <div className="border-t border-cream/20 bg-brand-900 px-3 py-2 text-xs text-cream/60">
        Isi materi akan ditampilkan kepada pengguna sesuai format yang dibuat.
      </div>
    </div>
  );
}
