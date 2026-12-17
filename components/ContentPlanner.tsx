import { useState } from "react"
import { Post, status } from "@/lib/planner"

type Props = { posts: Post[]; hasPosts: boolean; onToggle: (p: Post)=>void; onDelete: (p: Post)=>void; onEdit: (p: Post)=>void }

export default function ContentPlanner({ posts, hasPosts, onEdit, onToggle, onDelete }: Props) {
  const [message, setMessage] = useState("")
  if (!posts.length) return <p className="rounded-xl py-12 px-4 border border-dashed text-center">
    {hasPosts ? "No posts match. Try a different search or filter." : "Select New post to save your first idea. Add a date when you’re ready to schedule it."}
  </p>
  const ordered = [...posts].sort((a,b)=> Number(a.done) - Number(b.done) || (a.date || "z").localeCompare(b.date || "z"))
  return <div className="space-y-4">
    <span className="text-sm text-teal-800" role="status">{message}</span>
    {ordered.map(p=><article key={p.id} className="rounded-xl border bg-white p-5 break-words">
      <div className="flex flex-wrap gap-3 items-center text-xs text-slate-600">
        <span className="rounded-md bg-teal-50 text-teal-900 px-2 py-1 font-medium">{p.channel}</span>
        {p.date && <time dateTime={p.date}>{p.date}</time>}<span>{status(p)}</span>
      </div>
      <h2 className="font-semibold text-xl mt-3">{p.title}</h2>
      <p className="whitespace-pre-wrap text-slate-700 mt-2">{p.body}</p>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm mt-5 font-medium text-teal-800">
        <button onClick={()=>onEdit(p)}>Edit</button>
        <button onClick={async()=>{try{await navigator.clipboard.writeText(p.body); setMessage("Post text copied.")}catch{setMessage("Select the post text and copy it manually.")}}}>Copy text</button>
        <button onClick={()=>onToggle(p)}>{p.done ? "Reopen" : "Mark published"}</button>
        <button className="text-red-800" onClick={()=>{if(window.confirm("Delete “"+p.title+"”? This cannot be undone."))onDelete(p)}}>Delete</button>
      </div>
    </article>)}
  </div>
}
