"use client";

import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { AutoFocusPlugin } from "@lexical/react/LexicalAutoFocusPlugin";
import { editorTheme } from "./Theme";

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
import { useRoom, useEventListener } from "@liveblocks/react/suspense";


import {
  liveblocksConfig,
  LiveblocksPlugin,
  FloatingToolbar,
} from "@liveblocks/react-lexical";
import { Threads } from "@/app/Threads";
import { toast } from "../ui/toast";
import { authClient } from "@/lib/auth-client";
import { useEffect, useState } from "react";
import EditablePlugin from "./plugins/EditablePlugin";

interface editorProps {
  documentId: string;
  initialIsReadOnly: boolean;
}

export default function Editor({ documentId, initialIsReadOnly }: editorProps) {

  const room = useRoom();
  const [isReadOnly, setIsReadOnly] = useState(initialIsReadOnly);

  useEffect(() => {
    setIsReadOnly(initialIsReadOnly);
  }, [initialIsReadOnly]);


  const initialConfiguration = liveblocksConfig({
    namespace: "LiveDocs",
    theme: editorTheme,
    onError(error: Error) {
      throw error;
    },
    editable: !isReadOnly,
    nodes: [
      HeadingNode, QuoteNode, ListItemNode, ListNode, LinkNode, AutoLinkNode,
      CodeNode, CodeHighlightNode,
      TableNode, TableCellNode, TableRowNode, MarkNode
    ]
  });

  const { data: session } = authClient.useSession();

  useEventListener(({ event }) => {
    if (event.type === "PERMISSIONS_UPDATED" && event.userId === session?.user?.id) {
      room.reconnect();
      toast.add({ type: "success", description: "Your access level has been updated" });
    }
  });

  return (
    <LexicalComposer initialConfig={initialConfiguration}>
      <div className="flex flex-col h-full w-full bg-background overflow-hidden" >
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
            <AutoFocusPlugin />
            <TablePlugin />
            <MarkdownShortcutPlugin transformers={TRANSFORMERS} />
            <EditablePlugin isReadOnly={isReadOnly} />
          </div>
        </div>

        <LiveblocksPlugin>
          <Threads />
          <FloatingToolbar />
        </LiveblocksPlugin>
      </div>
    </LexicalComposer>
  );
}