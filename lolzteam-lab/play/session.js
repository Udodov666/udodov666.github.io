'use strict'
// A page-scoped store survives navigation inside the demo frame only.
// No forum accounts, persistence, upload endpoints or shared posts.
window.photoSession = (() => {
 const drafts = new Map()
 const threads = new Map()
 const photos = new Map()
 return {
  drafts: {
   setItem(key, value) { drafts.set(key, value) },
   removeItem(key) { drafts.delete(key) },
   getItem(key) { return drafts.get(key) ?? null }
  },
  has: link => photos.has(link),
  image(blob) {
   const link = URL.createObjectURL(blob)
   const key = 'photo-' + (photos.size + 1)
   photos.set(link, key)
   return { link, key }
  },
  request(id, data) {
   if (!id && !data) return Array.from(threads.values()).reverse()
   if (!id && data.action === 'create') {
    id = threads.size + 1
    threads.set(id, { ...data, id, created: Date.now(), views: 0,
     replies: [], poll: JSON.stringify(data.poll), vote: -1 })
    return { id }
   }
   const row = threads.get(id)
   if (!row) throw new Error('Тестовая тема закрыта. Создайте новую.')
   if (!data) {
    row.views++
    return structuredClone(row)
   }
   switch(data.action) {
    case 'edit':
     for (const key of ['title','body','tags','prefix']) row[key] = data[key]
     break
    case 'reply':
     row.replies.push({id:row.replies.length+1, body:data.body, created:Date.now()})
     break
    case 'vote': row.vote = data.vote; break
    case 'tags': row.tags = data.tags; break
    case 'watch': row.watch = data.watch; break
    default: throw new Error('Действие недоступно в демо')
   }
   return { id }
  }
 }
})()
