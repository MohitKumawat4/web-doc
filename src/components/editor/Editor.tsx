"use client";

import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { AutoFocusPlugin } from "@lexical/react/LexicalAutoFocusPlugin";
import { editorTheme } from "./Theme";
import OnChangePlugin from "./plugins/OnChangePlugin";
import ToolbarPlugin from './plugins/ToolbarPlugin'
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { ListNode, ListItemNode } from "@lexical/list";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { LinkNode, AutoLinkNode } from "@lexical/link";
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin";
import { ClickableLinkPlugin } from "@lexical/react/LexicalClickableLinkPlugin";
import { CodeNode, CodeHighlightNode } from "@lexical/code";
import { TableNode, TableCellNode, TableRowNode } from "@lexical/table";
import { TablePlugin } from "@lexical/react/LexicalTablePlugin";
import { MarkdownShortcutPlugin } from "@lexical/react/LexicalMarkdownShortcutPlugin";
import { TRANSFORMERS } from "@lexical/markdown";
import { MarkNode } from "@lexical/mark";
import { EditorState } from "lexical";
import { useEffect, useRef, useState } from "react";
import { useDebounce } from "use-debounce";
import axios from "axios";


interface editorProps {
  documentId: string,
  initialContent: string | "";
  isReadOnly: boolean;
  onThreadCreated: () => void;
}

export default function Editor({ documentId, initialContent, isReadOnly, onThreadCreated }: editorProps) {

  const [content, setContent] = useState<any>(null);
  const [debouncedContent] = useDebounce(content, 10000);
  const [isSaving, setIsSaving] = useState(false);

  const lastSavedContentRef = useRef<string | null>(
    initialContent ? JSON.stringify(initialContent) : null
  );
  const isFirstRenderRef = useRef(true);

  const getValidEditorState = (data: any) => {
    if (
      !data ||
      data === "" ||
      !data.root ||
      !data.root.children ||
      data.root.children.length === 0
    ) {
      return null;
    }

    return JSON.stringify(data);
  };

  const initialConfiguration = {
    namespace: "LiveDocs",
    theme: editorTheme,
    onError(error: Error) {
      throw error;
    },
    editorState: getValidEditorState(initialContent),
    editable: !isReadOnly,
    nodes: [
      HeadingNode, QuoteNode, ListItemNode, ListNode, LinkNode, AutoLinkNode,
      CodeNode, CodeHighlightNode,
      TableNode, TableCellNode, TableRowNode, MarkNode
    ]
  };

  const handleEditorChange = (editorState: EditorState) => {
    const json = editorState.toJSON();

    setContent(json);
  };
  const saveDocument = async () => {

    if (!content) return;

    setIsSaving(true);

    try {

      const response = await axios.patch(`/api/documents/${documentId}`, {
        content
      });

      lastSavedContentRef.current = JSON.stringify(content);

    } catch (error) {

      console.log(error);

    } finally {

      setIsSaving(false);

    }

  }


  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    if (!debouncedContent) return;

    const newContentString = JSON.stringify(debouncedContent);

    if (newContentString === lastSavedContentRef.current) {
      return;
    }

    saveDocument();
  }, [debouncedContent]);


  return (
    <LexicalComposer initialConfig={initialConfiguration}>
      <div className="flex flex-col h-full w-full bg-background overflow-hidden">
        <div className="sticky top-0 z-10 bg-background border-b border-border">
          <ToolbarPlugin />
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
          <div className="mx-auto max-w-220 min-h-264 bg-card text-card-foreground shadow-md rounded-lg border border-border p-10 relative">
            <ListPlugin />
            <LinkPlugin />
            <ClickableLinkPlugin newTab={true} />
            <RichTextPlugin
              contentEditable={
                <ContentEditable className="min-h-200 outline-none" />
              }
              placeholder={<div className="absolute top-10 left-10 text-muted-foreground pointer-events-none">Start typing...</div>}
              ErrorBoundary={({ children }) => <>{children}</>}
            />
            <HistoryPlugin />
            <OnChangePlugin onChange={handleEditorChange} />
            <AutoFocusPlugin />
            <TablePlugin />
            <MarkdownShortcutPlugin transformers={TRANSFORMERS} />
          </div>
        </div>
      </div>
    </LexicalComposer>
  );
}