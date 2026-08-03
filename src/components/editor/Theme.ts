export const editorTheme = {
  paragraph: "mb-2",
  heading: {
    h1: "text-4xl font-bold mb-5",
    h2: "text-3xl font-bold mb-3",
    h3: "text-2xl font-semibold mb-3",
  },
  text: {
    bold: "font-bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "line-through",
    code: "bg-muted p-1 rounded font-mono text-sm text-foreground",
  },
  code: "bg-muted text-foreground border border-border rounded-md p-4 font-mono text-sm overflow-x-auto my-3",
  table: "border-collapse border border-border w-full my-4",
  tableCell: "border border-border p-2",
  tableCellHeader: "bg-muted font-bold text-left",
  quote: "border-l-4 border-border pl-4 italic text-muted-foreground my-3",

  list: {
    ul: "list-disc ml-6 mb-2",
    ol: "list-decimal ml-6 mb-2",
    listitem: "ml-2",
    nested: {
      listitem: "list-none",
    },
  },
  link: "text-primary underline hover:text-primary/80 cursor-pointer",
  mark: "bg-yellow-500/25 border-b-2 border-yellow-500/60 cursor-pointer",
  markOverlap: "bg-orange-500/35 border-b-2 border-orange-500/70",
};
