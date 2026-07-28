"use client";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useEffect } from "react";

export default function OnChangePlugin() {
  const [editor] = useLexicalComposerContext();

  // useEffect(() => {
  //   return editor.registerUpdateListener(({ editorState }) => {
  //     console.log("Editor Changed!");
  //   });
  // }, [editor]);

  return null;
}