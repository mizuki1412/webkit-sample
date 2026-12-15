import {useState} from "react"
// tiptap 体积大，仅本页引入
import {KitRichText} from "@web-frame/components/kit-rich-text"

export default function RichTextPage() {
  const [content, setContent] = useState("demo")
  return (
    <div>
      test rich text
      <KitRichText value={content} onChange={setContent} />
    </div>
  )
}
