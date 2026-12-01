function IconoInstagram() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </g>
  </svg>;
}

export default function RedesSociales({ redes }) {
  return <ul className="redes-sociales">{redes.map(red => <li key={red.id}>
    {red.href ? <a href={red.href} aria-label={red.label}><IconoInstagram /></a>
      : <span className="enlace-pendiente" role="img" aria-label={`${red.label}: enlace pendiente`}
        title={`${red.label}: enlace pendiente`}><IconoInstagram /></span>}
  </li>)}</ul>;
}
