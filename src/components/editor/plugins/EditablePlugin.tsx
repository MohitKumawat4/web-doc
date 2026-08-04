import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useEffect } from "react";

// naya component, isi file mein ya alag plugin file mein
function EditablePlugin({ isReadOnly }: { isReadOnly: boolean }) {
    const [editor] = useLexicalComposerContext();

    useEffect(() => {
        editor.setEditable(!isReadOnly);
    }, [editor, isReadOnly]);

    return null;
}

export default EditablePlugin