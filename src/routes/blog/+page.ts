// @ts-nocheck

import { parseMeta } from '$lib/md/meta.ts'
import { titleCase } from 'title-case'

export const load = ({ params }) => {
  const files = import.meta.glob('./**/*.md', { eager: true })

  const posts = Object.entries(files)
    .map(([path, post]) => {
      const meta = parseMeta(post.metadata)

      return {
        url: 'blog/' + path.split('/').slice(1, -1),
        ...meta
      }
    })
    .filter((post) => !post.hide)
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  return { posts }
}
