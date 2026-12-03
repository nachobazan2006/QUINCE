import { useEffect, useId, useRef, useState } from 'react';
import ImagenAdaptable from '../common/ImagenAdaptable.jsx';
import EnlaceAccion from '../common/EnlaceAccion.jsx';
import PortadaDeportes from './PortadaDeportes.jsx';
import useCarruselEscritorio from '../../hooks/useCarruselEscritorio.js';

export default function PortadaInicio({ categorias, etiqueta = 'Colecciones', principal = false, indicadoresEnTodas = false,
  rotacion, catalogo = [], carruselEscritorio = false }) {
  const [activa, setActiva] = useState(0);
  const [indiceEnFoco, setIndiceEnFoco] = useState(null);
  const tira = useRef(null);
  const id = useId();
  const carrusel = useCarruselEscritorio(tira, carruselEscritorio, categorias.length);
  const etiquetaRotacion = carrusel.automatico ? 'Pausar carrusel' : 'Reanudar carrusel';

  useEffect(() => {
    const elemento = tira.current;
    if (!elemento) return;
    if (!('IntersectionObserver' in window)) {
      setIndiceEnFoco(0);
      return;
    }

    const proporcionesVisibles = new Map();
    const observador = new IntersectionObserver(entradas => {
      entradas.forEach(entrada => {
        if (entrada.isIntersecting) proporcionesVisibles.set(entrada.target, entrada.intersectionRatio);
        else proporcionesVisibles.delete(entrada.target);
      });
      const tarjetaEnFoco = [...proporcionesVisibles.entries()]
        .sort((a, b) => b[1] - a[1])[0]?.[0];
      setIndiceEnFoco(tarjetaEnFoco ? [...elemento.children].indexOf(tarjetaEnFoco) : null);
    }, { threshold: [0.35, 0.55, 0.75] });

    [...elemento.children].forEach(tarjeta => observador.observe(tarjeta));
    return () => observador.disconnect();
  }, [categorias.length, rotacion?.categoryId]);

  function irA(indice) {
    const elemento = tira.current;
    const destino = elemento.children[indice];
    if (!destino) return;
    setActiva(indice);
    // respetamos el movimiento reducido y dejamos el gesto táctil en manos del navegador
    elemento.scrollTo({ left: destino.offsetLeft - elemento.children[0].offsetLeft,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return <section className={`portada-inicio${carrusel.activo ? ' portada-carrusel-escritorio' : ''}`}
    aria-label={etiqueta}
    onFocus={carrusel.activo ? event => carrusel.setConFoco(event.target.matches(':focus-visible')) : undefined}
    onBlur={carrusel.activo ? event => {
      if (!event.currentTarget.contains(event.relatedTarget)) carrusel.setConFoco(false);
    } : undefined}>
    {carrusel.activo && <button type="button" className="boton-automatico-carrusel" aria-controls={id}
      aria-label={etiquetaRotacion} title={etiquetaRotacion} onClick={carrusel.alternarAutomatico}>
      <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24">
        {carrusel.automatico
          ? <path d="M9 5v14m6-14v14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          : <path d="M9 5.8a.8.8 0 0 0-1.2.7v11a.8.8 0 0 0 1.2.7l9-5.5a.8.8 0 0 0 0-1.4Z" fill="currentColor" />}
      </svg>
    </button>}
    <div className="tira-portadas" ref={tira} id={id} tabIndex={0} aria-label={etiqueta}
      onPointerEnter={carrusel.activo ? event => { if (event.pointerType === 'mouse') carrusel.setConMouse(true); } : undefined}
      onPointerLeave={carrusel.activo ? () => carrusel.setConMouse(false) : undefined}
      onPointerDown={carrusel.activo ? carrusel.interrumpirDesplazamiento : undefined}
      onWheel={carrusel.activo ? event => {
        if (event.deltaX !== 0 || event.shiftKey) carrusel.interrumpirDesplazamiento();
      } : undefined}
      onScroll={() => {
        if (carrusel.activo) {
          carrusel.sincronizar();
          return;
        }
        const elemento = tira.current;
        const posiciones = [...elemento.children].map(hijo => Math.abs(hijo.offsetLeft - elemento.children[0].offsetLeft - elemento.scrollLeft));
        setActiva(posiciones.indexOf(Math.min(...posiciones)));
      }} onKeyDown={event => {
        if (event.target !== event.currentTarget || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        if (carrusel.activo) {
          if (event.key === 'Home' || event.key === 'End') {
            carrusel.irA(event.key === 'Home' ? 0 : carrusel.total - 1);
          } else carrusel.mover(event.key === 'ArrowRight' ? 1 : -1);
          return;
        }
        irA(event.key === 'Home' ? 0 : event.key === 'End' ? categorias.length - 1
          : Math.max(0, Math.min(categorias.length - 1, activa + (event.key === 'ArrowRight' ? 1 : -1))));
      }}>
      {categorias.map((categoria, indice) => rotacion?.categoryId === categoria.id
        ? <PortadaDeportes key={categoria.id} categoria={categoria}
          disciplinas={(categoria.childIds || []).map(id => catalogo.find(item => item.id === id)).filter(item => item?.image)}
          intervalo={Number.isFinite(rotacion.intervalMs) && rotacion.intervalMs >= 5000 ? rotacion.intervalMs : 5000}
          enFocoMovil={indiceEnFoco === indice} />
        : <article className={`categoria-portada${categoria.coverContrast ? ' portada-con-contraste' : ''}${indiceEnFoco === indice ? ' portada-en-foco' : ''}`} key={categoria.id}>
        <ImagenAdaptable imagen={categoria.image} prioritaria={principal && indice === 0}
          sizes="(min-width: 1024px) 25vw, (min-width: 600px) 50vw, 90vw" />
        <div className="texto-portada">
          <h2>{categoria.name}</h2>
          {categoria.subtitle && <p>{categoria.subtitle}</p>}
          <EnlaceAccion accion={categoria.action} className="accion-portada" />
        </div>
        {(indice === 0 || indicadoresEnTodas) && <div className="indicadores-escritorio" aria-hidden="true">
          {categorias.map((item, posicion) => <span className={posicion === 0 ? 'actual' : ''} key={item.id} />)}
        </div>}
      </article>)}
    </div>
    {carrusel.activo && <>
      {[-1, 1].map(paso => <button key={paso} type="button" aria-controls={id}
        className={`flecha-carrusel-escritorio flecha-carrusel-${paso < 0 ? 'anterior' : 'siguiente'}`}
        aria-label={paso < 0 ? 'Deporte anterior' : 'Siguiente deporte'} disabled={paso < 0 ? carrusel.indice === 0 : carrusel.indice === carrusel.total - 1} onClick={() => carrusel.mover(paso)}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d={paso < 0 ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7'} />
        </svg>
      </button>)}
      <div className="indicadores-carrusel-escritorio" role="group" aria-label="Posiciones del carrusel">
        {Array.from({ length: carrusel.total }, (_, indice) => <button key={indice} type="button"
          aria-label={`Mostrar desde ${categorias[indice].name}`} aria-controls={id}
          aria-current={carrusel.indice === indice ? 'true' : undefined} onClick={() => carrusel.irA(indice)}>
          <span aria-hidden="true" />
        </button>)}
      </div>
    </>}
    {!rotacion && !carrusel.activo && <div className="indicadores-portada" role="group" aria-label="Cambiar categoría">
      {categorias.map((categoria, indice) => <button key={categoria.id} type="button"
        aria-label={`Ver ${categoria.name}`} aria-current={activa === indice ? 'true' : undefined}
        aria-controls={id} onClick={() => irA(indice)}><span /></button>)}
    </div>}
    {!rotacion && !carrusel.activo && categorias.length > 1 && <p className="solo-lectores" role="status" aria-live="polite">
      Categoría {activa + 1} de {categorias.length}: {categorias[activa]?.name}.
    </p>}
  </section>;
}
