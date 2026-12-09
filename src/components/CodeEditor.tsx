import { useEffect, useRef } from "react";
import { EditorView, minimalSetup } from "codemirror";
import { keymap, lineNumbers } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { python } from "@codemirror/lang-python";
import { HighlightStyle, syntaxHighlighting, indentUnit } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.operatorKeyword, t.bool, t.null], color: "var(--tok-kw)" },
  { tag: [t.string, t.special(t.string)], color: "var(--tok-str)" },
  { tag: t.number, color: "var(--tok-num)" },
  { tag: t.comment, color: "var(--tok-com)", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "var(--tok-fn)" },
]);

export function CodeEditor({ value, onChange, readOnly, label, jumpTo }: { value: string; onChange?: (v: string) => void; readOnly?: boolean; label: string; jumpTo?: { line: number; nonce: number } }) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const changeRef = useRef(onChange);
  changeRef.current = onChange;

  useEffect(() => {
    view.current = new EditorView({
      parent: host.current!,
      doc: value,
      extensions: [
        minimalSetup,
        lineNumbers(),
        python(),
        indentUnit.of("    "),
        closeBrackets(),
        keymap.of([...closeBracketsKeymap, indentWithTab]),
        syntaxHighlighting(highlight),
        EditorView.editable.of(!readOnly),
        EditorView.contentAttributes.of({ "aria-label": label, autocapitalize: "off", autocorrect: "off", spellcheck: "false" }),
        EditorView.updateListener.of((u) => u.docChanged && changeRef.current?.(u.state.doc.toString())),
      ],
    });
    return () => view.current?.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readOnly]);

  // Replace content when the value is changed from outside (e.g. Reset).
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  // Move the cursor to a line (e.g. the line an error points at) and focus the editor.
  useEffect(() => {
    const v = view.current;
    if (!v || !jumpTo) return;
    const n = Math.min(Math.max(1, jumpTo.line), v.state.doc.lines);
    const pos = v.state.doc.line(n).from;
    v.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: "center" }) });
    v.focus();
  }, [jumpTo]);

  return <div ref={host} />;
}
