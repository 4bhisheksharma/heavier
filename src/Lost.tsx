/** The nought in 404. */
export function Zero() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <path className="thread" d="M100 200q-9 10 0 20t0 20" fill="none" stroke="#2a0b1f" strokeWidth="4" strokeLinecap="round" />
      <g className="ball">
        <path className="skin" d="M92 190h16l6 12H86Z" fill="#e8357f" />
        <circle cx="100" cy="100" r="97" fill="#2a0b1f" />
        <circle className="skin" cx="100" cy="100" r="97" fill="#ff62ab" />
        <path d="M44 82a60 60 0 0 1 38-42" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" opacity="0.75" />
        <text className="tonne" x="100" y="122" textAnchor="middle" fontSize="54" fontWeight="800" fill="#ffd450">1 t</text>
      </g>
    </svg>
  )
}
