"use client"

import { useEffect, useState } from "react"
import { CalendarDays, Download, Feather, Plus, Search } from "lucide-react"
import { key, loadPosts, Post, saveFile, status, today } from "@/lib/planner"
import ContentCreator from "./ContentCreator"
import ContentPlanner from "./ContentPlanner"

export default function Dashboard() {
  const [posts, setPosts] = useState<Post[]>([])
  const [edit, setEdit] = useState<Post | null>(null)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("All")
  const [ready, setReady] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    try {
      setPosts(loadPosts())
      setReady(true)
    } catch {
      setError("Could not read your saved posts. Check browser storage before reloading. No data has been overwritten.")
    }
  }, [])

  function commit(next: Post[], message: string) {
    try {
      if (JSON.stringify(loadPosts()) !== JSON.stringify(posts)) {
        setError("Your plan changed in another tab. Copy any unsaved text, then refresh to see it.")
        return
      }
      localStorage.setItem(key, JSON.stringify(next))
      setPosts(next)
      setEdit(null)
      setError("")
      setNotice(message)
    } catch {
      setError("Could not save. Check available browser storage. Your text is still here.")
    }
  }

  function save(p: Post) {
    commit([p, ...posts.filter(x => x.id !== p.id)], "Saved on this device.")
    setQuery("")
    setFilter("All")
  }

  const visible = posts.filter(p => (filter === "All" || status(p) === filter) &&
    [p.title, p.channel, p.body].join(" ").toLowerCase().includes(query.toLowerCase().trim()))
  const due = posts.filter(p => p.date && p.date <= today() && !p.done).length
  const published = posts.filter(p => p.done).length

  return <div className="min-h-screen bg-slate-50 text-slate-900">
    <header className="border-b bg-white">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2 font-bold text-lg"><Feather className="text-teal-700"/>MarketMate</div>
        <button disabled={!posts.length} className="flex items-center gap-2 text-sm text-teal-800 disabled:text-slate-400" onClick={() => saveFile(posts)}>
          <Download size={16}/>Export JSON
        </button>
      </div>
    </header>
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-wrap gap-4 justify-between items-center">
        <div><h1 className="text-3xl font-bold tracking-tight">Content planner</h1>
          <p className="text-sm text-slate-600 mt-1">Saved in this browser only. Publish manually on each channel.</p></div>
        {!edit && <button className="mm-primary" disabled={!ready} onClick={() => { setNotice(""); setEdit({id:"",title:"",body:"",channel:"LinkedIn",date:"",done:false}) }}><Plus size={18}/>New post</button>}
      </div>
      {error && <p role="alert" className="mt-4 p-3 text-red-900 bg-red-50 rounded-xl">{error}</p>}
      <div role="status" className="mt-3 text-sm text-teal-800">{notice}</div>
      {edit ? <ContentCreator post={edit} onSave={save} onCancel={() => setEdit(null)}/> :
        <>
          <div className="my-6 grid grid-cols-3 gap-2 sm:gap-4">
            {[[posts.length, "Total posts"], [due, "Due now"], [published, "Published"]].map(([num, label], i) =>
              <div key={label} className={"rounded-xl p-3 sm:p-5 " + (i === 1 ? "bg-teal-900 text-white" : "bg-white border")}>
                <p className="text-xs sm:text-sm font-medium">{label}</p>
                <div className="text-3xl font-semibold mt-2 flex justify-between items-center">{num}{i===1 && <CalendarDays size={20}/>}</div>
              </div>)}
          </div>
          <div className="flex flex-wrap gap-3 mb-4">
            <label className="flex flex-1 items-center gap-2 bg-white border rounded-lg px-3 py-2 min-w-[160px]"><Search size={16}/>
              <input className="w-full min-w-0" aria-label="Search posts" placeholder="Search posts or channels" value={query} onChange={e => setQuery(e.target.value)}/></label>
            <select className="border bg-white px-3 py-2 rounded-lg" value={filter} aria-label="Filter posts" onChange={e=>setFilter(e.target.value)}>
              {["All","Draft","Planned","Today","Overdue","Published"].map(k=><option key={k}>{k}</option>)}
            </select>
          </div>
          {ready && <ContentPlanner posts={visible} hasPosts={posts.length > 0} onEdit={p => { setNotice(""); setEdit(p) }}
            onToggle={p=>commit(posts.map(x => x.id===p.id ? {...x,done:!x.done}:x),p.done?"Post reopened.":"Marked as published.")}
            onDelete={p=>commit(posts.filter(x=>x.id!==p.id), "Post deleted.")}/>}
        </>}
    </div>
  </div>
}
