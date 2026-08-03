"use client";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getSelection, $isRangeSelection, $isRootNode } from "lexical";
import { useEffect, useState } from "react";
import { $isHeadingNode, $isQuoteNode } from "@lexical/rich-text";
import { $isListNode, $isListItemNode } from "@lexical/list";
import { $isCodeNode } from "@lexical/code";
import { $getSelectionStyleValueForProperty } from "@lexical/selection";
export function useToolbar() {
  const [editor] = useLexicalComposerContext();

  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [isCode, setIsCode] = useState(false);
  const [blockType, setBlockType] = useState("Paragraph");
  const [isBulletList, setIsBulletList] = useState(false);
  const [isNumberedList, setIsNumberedList] = useState(false);
  const [fontFamily, setFontFamily] = useState("Arial");
  const [fontSize, setFontSize] = useState("15px");
  const [fontColor, setFontColor] = useState("#000000");
  const [align, setAlign] = useState("left");

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const selection = $getSelection();

        if ($isRangeSelection(selection)) {
          setIsBold(selection.hasFormat("bold"));
          setIsItalic(selection.hasFormat("italic"));
          setIsUnderline(selection.hasFormat("underline"));
          setIsStrikethrough(selection.hasFormat("strikethrough"));
          setIsCode(selection.hasFormat("code"));

          setFontFamily($getSelectionStyleValueForProperty(selection, "font-family", "Arial"));
          setFontSize($getSelectionStyleValueForProperty(selection, "font-size", "15px"));
          setFontColor($getSelectionStyleValueForProperty(selection, "color", "#000000"));

          const node = selection.anchor.getNode();

          if ($isRootNode(node)) {
            setBlockType("Paragraph");
            return;
          }
          const topLevelElement = node.getTopLevelElementOrThrow();
          setAlign(topLevelElement.getFormatType() || "left");
          if ($isListNode(topLevelElement)) {
            const type = topLevelElement.getListType();

            setIsBulletList(type === "bullet");
            setIsNumberedList(type === "number");
          } else {
            setIsBulletList(false);
            setIsNumberedList(false);
          }

          if ($isHeadingNode(topLevelElement)) {
            switch (topLevelElement.getTag()) {
              case "h1":
                setBlockType("Heading 1");
                break;

              case "h2":
                setBlockType("Heading 2");
                break;

              case "h3":
                setBlockType("Heading 3");
                break;
            }
          } else if ($isQuoteNode(topLevelElement)) {
            setBlockType("Quote");
          } else if ($isCodeNode(topLevelElement)) {
            setBlockType("Code Block");
          } else {
            setBlockType("Paragraph");
          }
        }
      });
    });
  }, [editor]);

  return {
    editor,

    isBold,
    isItalic,
    isUnderline,
    isStrikethrough,
    isCode,
    fontFamily,
    setFontFamily,
    fontSize,
    setFontSize,
    fontColor,
    setFontColor,
    align,

    blockType,
    setBlockType,
    isBulletList,
    isNumberedList
  };
}
