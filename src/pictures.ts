import type { Load } from './pick.ts'

const files = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })
export const picture = ({ thing: { id } }: Load) => files[`./pictures/${id}.webp`]
