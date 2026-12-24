import { useEffect, useRef, useState } from "react";
import { EditorContent, Node, mergeAttributes, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { uploadImage } from "@/lib/upload";

/** Keeps a clip that is already in the text; without this the editor would drop it on save. */
const Clip = Node.create({
  name: "clip",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ src: { default: null }, poster: { default: null }, title: { default: null } }),
  parseHTML: () => [{ tag: "video[src]" }],
  renderHTML: ({ HTMLAttributes }) => ["video", mergeAttributes(HTMLAttributes, { controls: "", playsinline: "", preload: "metadata" })],
});

export function RichText({ value, onChange, id }: { value: string; onChange: (html: string) => void; id: string }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true, defaultProtocol: "https" } }),
      Image,
      Clip,
      Placeholder.configure({ placeholder: "Start writing. Use the toolbar for headings, links, lists and images." }),
    ],
    content: value || "",
    editorProps: { attributes: { id, class: "prose-etw min-h-[320px] max-w-none px-5 py-4 focus:outline-none", "aria-multiline": "true", role: "textbox" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  // Keep the editor in step if the value is replaced from outside (e.g. opening another item).
  useEffect(() => {
    if (editor && value !== editor.getHTML() && !(editor.isEmpty && !value)) editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  async function insertImage(file?: File) {
    if (!file || !editor) return;
    setUploading(true);
    try {
      const src = await uploadImage(file, "articles");
      editor.chain().focus().setImage({ src, alt: "" }).run();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  if (!editor) return <div className="field min-h-[380px]" />;

  return (
    <div className="overflow-hidden rounded-[var(--radius-control)] border border-line bg-white focus-within:border-navy focus-within:ring-3 focus-within:ring-navy/15">
      <div className="sticky top-0 z-10 flex flex-wrap gap-0.5 border-b border-line bg-paper/95 p-1.5 backdrop-blur" role="toolbar" aria-label="Formatting">
        <Tool editor={editor} label="Heading" icon={Heading2} active={editor.isActive("heading", { level: 2 })} run={(c) => c.toggleHeading({ level: 2 })} />
        <Tool editor={editor} label="Subheading" icon={Heading3} active={editor.isActive("heading", { level: 3 })} run={(c) => c.toggleHeading({ level: 3 })} />
        <Sep />
        <Tool editor={editor} label="Bold" icon={Bold} active={editor.isActive("bold")} run={(c) => c.toggleBold()} />
        <Tool editor={editor} label="Italic" icon={Italic} active={editor.isActive("italic")} run={(c) => c.toggleItalic()} />
        <button type="button" title="Link" aria-label="Link" aria-pressed={editor.isActive("link")} onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            const current = editor.getAttributes("link").href as string | undefined;
            const url = window.prompt("Link address (leave empty to remove the link)", current ?? "https://");
            if (url === null) return;
            if (!url.trim()) editor.chain().focus().unsetLink().run();
            else editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
          }}
          className={toolClass(editor.isActive("link"))}><Link2 size={17} /></button>
        <Sep />
        <Tool editor={editor} label="Bulleted list" icon={List} active={editor.isActive("bulletList")} run={(c) => c.toggleBulletList()} />
        <Tool editor={editor} label="Numbered list" icon={ListOrdered} active={editor.isActive("orderedList")} run={(c) => c.toggleOrderedList()} />
        <Tool editor={editor} label="Quote or callout" icon={Quote} active={editor.isActive("blockquote")} run={(c) => c.toggleBlockquote()} />
        <Tool editor={editor} label="Divider" icon={Minus} run={(c) => c.setHorizontalRule()} />
        <button type="button" title="Insert image" aria-label="Insert image" disabled={uploading} onMouseDown={(e) => e.preventDefault()} onClick={() => fileRef.current?.click()} className={toolClass(false)}>
          <ImagePlus size={17} />
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => insertImage(e.target.files?.[0])} />
        <span className="ml-auto flex">
          <Tool editor={editor} label="Undo" icon={Undo2} run={(c) => c.undo()} />
          <Tool editor={editor} label="Redo" icon={Redo2} run={(c) => c.redo()} />
        </span>
      </div>
      {uploading && <p className="border-b border-line bg-amber/15 px-4 py-2 text-sm">Uploading image…</p>}
      <EditorContent editor={editor} />
    </div>
  );
}

type Chain = ReturnType<Editor["chain"]>;
const toolClass = (active: boolean) => `grid h-9 w-9 place-items-center rounded-md transition-colors disabled:opacity-40 ${active ? "bg-navy text-white" : "text-ink hover:bg-ink/8"}`;
const Sep = () => <span className="mx-1 my-1.5 w-px bg-line" />;

function Tool({ editor, label, icon: Icon, active = false, run }: { editor: Editor; label: string; icon: typeof Bold; active?: boolean; run: (c: Chain) => Chain }) {
  return (
    // onMouseDown keeps focus (and the page's scroll position) inside the editor.
    <button type="button" title={label} aria-label={label} aria-pressed={active} onMouseDown={(e) => e.preventDefault()} onClick={() => run(editor.chain().focus()).run()} className={toolClass(active)}>
      <Icon size={17} />
    </button>
  );
}
