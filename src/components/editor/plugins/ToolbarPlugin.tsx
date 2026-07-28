"use client";

import {
  $getSelection,
  $isRangeSelection,
  $createParagraphNode,
  FORMAT_TEXT_COMMAND,
  UNDO_COMMAND,
  REDO_COMMAND,
  FORMAT_ELEMENT_COMMAND,
  $isTextNode,
} from "lexical";
import {
  INSERT_UNORDERED_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
} from "@lexical/list";
import { $createHeadingNode, $createQuoteNode } from "@lexical/rich-text";
import { $setBlocksType, $patchStyleText } from "@lexical/selection";
import { $createCodeNode } from "@lexical/code";
import { INSERT_TABLE_COMMAND } from "@lexical/table";
import { TOGGLE_LINK_COMMAND } from "@lexical/link";
import ToolbarButton from "../editor-components/ToolbarButton";
import { 
  Bold, Italic, Redo2, Underline, Undo2, Strikethrough, Code, Eraser,
  AlignLeft, AlignCenter, AlignRight, AlignJustify, Table, List, ListOrdered, Link2
} from "lucide-react";
import { BlockSelector } from "../editor-components/BlockSelector";
import { useToolbar } from "../hooks/useToolbar";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";

const FONT_FAMILIES = ["Arial", "Courier New", "Georgia", "Times New Roman", "Trebuchet MS", "Verdana"];
const FONT_SIZES = ["10px", "12px", "14px", "15px", "16px", "18px", "20px", "24px", "30px"];

export default function ToolbarPlugin() {
  const {
    editor,
    isBold,
    isItalic,
    isUnderline,
    isStrikethrough,
    isCode,
    fontFamily,
    fontSize,
    fontColor,
    align,
    blockType,
    setBlockType,
    isBulletList,
    isNumberedList,
  } = useToolbar();
  
  const { theme, setTheme } = useTheme();

  const handleBlockTypeChange = (value: string) => {
    setBlockType(value);

    editor.update(() => {
      const selection = $getSelection();

      if (!$isRangeSelection(selection)) {
        return;
      }

      switch (value) {
        case "Paragraph":
          $setBlocksType(selection, () => $createParagraphNode());
          break;
        case "Heading 1":
          $setBlocksType(selection, () => $createHeadingNode("h1"));
          break;
        case "Heading 2":
          $setBlocksType(selection, () => $createHeadingNode("h2"));
          break;
        case "Heading 3":
          $setBlocksType(selection, () => $createHeadingNode("h3"));
          break;
        case "quote":
          $setBlocksType(selection, () => $createQuoteNode());
          break;
        case "Code Block":
          $setBlocksType(selection, () => $createCodeNode());
          break;
      }
    });
  };

  const applyStyleText = (styles: Record<string, string>) => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $patchStyleText(selection, styles);
      }
    });
  };

  const onFontFamilySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    applyStyleText({ "font-family": e.target.value });
  };

  const onFontSizeSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    applyStyleText({ "font-size": e.target.value });
  };

  const onFontColorSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    applyStyleText({ color: e.target.value });
  };

  return (
    <div className="flex items-center flex-wrap gap-2 border-b border-border p-2 bg-background">
      <ToolbarButton onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}>
        <Undo2 size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}>
        <Redo2 size={16} />
      </ToolbarButton>

      <div className="h-6 w-px bg-border mx-1" />

      <ToolbarButton active={isBold} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}>
        <Bold size={16} />
      </ToolbarButton>
      <ToolbarButton active={isItalic} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}>
        <Italic size={16} />
      </ToolbarButton>
      <ToolbarButton active={isUnderline} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}>
        <Underline size={16} />
      </ToolbarButton>
      <ToolbarButton active={isStrikethrough} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "strikethrough")}>
        <Strikethrough size={16} />
      </ToolbarButton>
      <ToolbarButton active={isCode} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "code")}>
        <Code size={16} />
      </ToolbarButton>

      <ToolbarButton onClick={() => {
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            $patchStyleText(selection, {
              'font-family': null,
              'font-size': null,
              'color': null,
              'background-color': null,
            });
            selection.getNodes().forEach(node => {
              if ($isTextNode(node)) {
                node.setFormat(0);
              }
            });
          }
        });
      }}>
        <Eraser size={16} />
      </ToolbarButton>

      <div className="h-6 w-px bg-border mx-1" />

      <select className="border border-border rounded px-1 py-1 text-sm bg-background text-foreground" value={fontFamily} onChange={onFontFamilySelect}>
        {FONT_FAMILIES.map(font => <option key={font} value={font}>{font}</option>)}
      </select>

      <select className="border border-border rounded px-1 py-1 text-sm bg-background text-foreground" value={fontSize} onChange={onFontSizeSelect}>
        {FONT_SIZES.map(size => <option key={size} value={size}>{size}</option>)}
      </select>

      <input 
        type="color" 
        className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0" 
        value={fontColor} 
        onChange={onFontColorSelect} 
        title="Text Color"
      />

      <div className="h-6 w-px bg-border mx-1" />

      <BlockSelector value={blockType} onValueChange={handleBlockTypeChange} />

      <div className="h-6 w-px bg-border mx-1" />

      <ToolbarButton onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "left")} active={align === "left"}>
        <AlignLeft size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "center")} active={align === "center"}>
        <AlignCenter size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "right")} active={align === "right"}>
        <AlignRight size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "justify")} active={align === "justify"}>
        <AlignJustify size={16} />
      </ToolbarButton>

      <div className="h-6 w-px bg-border mx-1" />

      <ToolbarButton onClick={() => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)} active={isBulletList}>
        <List size={16} />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)} active={isNumberedList}>
        <ListOrdered size={16} />
      </ToolbarButton>
      
      <div className="h-6 w-px bg-border mx-1" />

      <ToolbarButton onClick={() => {
        const url = prompt("Enter URL");
        if (!url) return;
        editor.dispatchCommand(TOGGLE_LINK_COMMAND, { url, target: "_blank" });
      }}>
        <Link2 size={16} />
      </ToolbarButton>

      <ToolbarButton onClick={() => {
        editor.dispatchCommand(INSERT_TABLE_COMMAND, { columns: "3", rows: "3", includeHeaders: true });
      }}>
        <Table size={16} />
      </ToolbarButton>

      <div className="flex-1" />

      <ToolbarButton onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
        {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
      </ToolbarButton>

    </div>
  );
}
