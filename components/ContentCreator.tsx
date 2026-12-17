import { useState } from "react"
import { channels, Post, postSchema } from "@/lib/planner"

type Props = { post: Post; onSave: (post: Post) => void; onCancel: () => void }

export default function ContentCreator({post, onSave, onCancel}: Props) {
  const [draft,set] = useState(post)
  const valid = draft.title.trim() && draft.body.trim()
  return <form className="mt-5 space-y-4 bg-white p-5 sm:p-8 border rounded-xl" onSubmit={e => {
    e.preventDefault()
    if (!valid) return
    onSave(postSchema.parse({...draft, id: draft.id || crypto.randomUUID()}))
  }}>
    <h2 className="text-xl font-semibold">{post.id ? "Edit post" : "New post"}</h2>
    <div className="grid gap-4 sm:grid-cols-2">
      <label>Channel<select className="mm-field" value={draft.channel} onChange={e=>set({...draft,channel:e.target.value as Post["channel"]})}>
        {channels.map(c=><option key={c}>{c}</option>)}
      </select></label>
      <label>Publish date (optional)<input type="date" max="9999-12-31" className="mm-field" value={draft.date} onChange={e=>set({...draft,date:e.target.value})}/></label>
    </div>
    <label className="block">Title<input autoFocus required maxLength={160} className="mm-field" value={draft.title} onChange={e=>set({...draft,title:e.target.value})}/></label>
    <label className="block">Post text<textarea required maxLength={12000} rows={7} className="mm-field" value={draft.body} onChange={e=>set({...draft,body:e.target.value})}/></label>
    <p className="text-sm text-slate-600">{draft.body.length} characters · {draft.body.trim().split(/\s+/).filter(Boolean).length} words</p>
    <div className="flex gap-5">
      <button type="submit" className="mm-primary" disabled={!valid}>Save post</button>
      <button type="button" onClick={()=>{if(JSON.stringify(post) === JSON.stringify(draft) || window.confirm("Discard unsaved edits?")) onCancel()}}>Cancel</button>
    </div>
  </form>
}
