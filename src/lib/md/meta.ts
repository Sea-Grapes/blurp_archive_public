import { titleCase } from 'title-case'

interface MetaData {
  title: string
  desc: string
  date: string
}

export function parseMeta(data: any): MetaData {
  return {
    ...data,
    title: titleCase(data.title) ?? 'Untitled Post',
    desc: data.desc ?? 'No description',
  }
}
