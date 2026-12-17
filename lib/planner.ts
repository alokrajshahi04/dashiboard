import { z } from "zod"

export const channels = ["Instagram", "LinkedIn", "X", "Blog", "Newsletter"] as const
export const postSchema = z.object({
  id: z.string().min(1),
  channel: z.enum(channels),
  title: z.string().trim().min(1).max(160),
  body: z.string().trim().min(1).max(12000),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")),
  done: z.boolean(),
})
export type Post = z.infer<typeof postSchema>
export const key = "marketmate.posts.v1"
export function loadPosts() {
  return postSchema.array().parse(JSON.parse(localStorage.getItem(key) ?? "[]"))
}

export function today() {
  const now = new Date()
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-")
}

export function status(p: Post) {
  if (p.done) return "Published"
  if (!p.date) return "Draft"
  if (p.date === today()) return "Today"
  return p.date < today() ? "Overdue" : "Planned"
}

export function saveFile(posts: Post[]) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(posts, null, 2)], { type: "application/json" }))
  const link = document.createElement("a")
  link.href = url
  link.download = "marketmate-" + today() + ".json"
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
