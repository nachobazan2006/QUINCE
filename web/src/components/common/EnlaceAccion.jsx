import { Link } from 'react-router';

export default function EnlaceAccion({ accion, className = '' }) {
  if (!accion) return null;
  if (/^https?:\/\//i.test(accion.href)) return <a className={`enlace-accion ${className}`}
    href={accion.href} target="_blank" rel="noopener noreferrer">{accion.label}</a>;
  return accion.href ? <Link className={`enlace-accion ${className}`} to={accion.href}>{accion.label}</Link>
    : <span className={`enlace-accion accion-pendiente ${className}`} aria-disabled="true">{accion.label}</span>;
}
