/** The site's mark, the same shape as public/favicon.svg. */
export function Mark() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path stroke="currentColor" strokeWidth="7" strokeLinecap="round" d="M6 40 58 56"/>
      <circle fill="currentColor" cx="43" cy="30" r="17"/>
      <circle fill="var(--mark, #e8357f)" cx="14" cy="29" r="8"/>
    </svg>
  )
}
