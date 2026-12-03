import { useCallback, useEffect, useRef, useState } from 'react';

const INTERVALO_MS = 4000;
const cercano = (puntos, actual) => puntos.reduce((mejor, punto, indice) =>
  Math.abs(punto - actual) < Math.abs(puntos[mejor] - actual) ? indice : mejor, 0);

export default function useCarruselEscritorio(tira, habilitado, cantidad) {
  const [puntos, setPuntos] = useState([]);
  const [indice, setIndice] = useState(0);
  const [reducido, setReducido] = useState(true);
  const [preferenciaAutomatica, setPreferenciaAutomatica] = useState(null);
  const [visible, setVisible] = useState(false);
  const [pestanaVisible, setPestanaVisible] = useState(false);
  const [conMouse, setConMouse] = useState(false);
  const [conFoco, setConFoco] = useState(false);
  const destino = useRef(null);
  const sentido = useRef(1);
  const total = puntos.length;
  const activo = habilitado && total > 1;
  const automatico = preferenciaAutomatica ?? !reducido;

  useEffect(() => {
    const elemento = tira.current;
    if (!habilitado || !elemento) return;
    const escritorio = window.matchMedia('(min-width: 1024px)');
    const movimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    function medir() {
      destino.current = null;
      if (!escritorio.matches) {
        setPuntos([]);
        return;
      }
      const hijos = [...elemento.children];
      const maximo = Math.max(0, elemento.scrollWidth - elemento.clientWidth);
      const nuevos = [];
      for (const hijo of hijos) {
        const posicion = Math.min(maximo, hijo.offsetLeft - hijos[0].offsetLeft);
        if (!nuevos.length || posicion - nuevos.at(-1) > 2) nuevos.push(posicion);
      }
      setPuntos(previos =>
        previos.length === nuevos.length && previos.every((p, i) => p === nuevos[i]) ? previos : nuevos);
      setIndice(cercano(nuevos, elemento.scrollLeft));
    }
    const actualizarMovimiento = () => setReducido(movimiento.matches);
    const actualizarPestana = () => setPestanaVisible(!document.hidden);
    const resize = new ResizeObserver(medir);
    const interseccion = new IntersectionObserver(([entrada]) => setVisible(entrada.intersectionRatio >= 0.35),
      { threshold: 0.35 });
    resize.observe(elemento);
    interseccion.observe(elemento);
    escritorio.addEventListener('change', medir);
    movimiento.addEventListener('change', actualizarMovimiento);
    document.addEventListener('visibilitychange', actualizarPestana);
    medir();
    actualizarMovimiento();
    actualizarPestana();
    return () => {
      resize.disconnect();
      interseccion.disconnect();
      escritorio.removeEventListener('change', medir);
      movimiento.removeEventListener('change', actualizarMovimiento);
      document.removeEventListener('visibilitychange', actualizarPestana);
    };
  }, [tira, habilitado, cantidad]);

  const irA = useCallback((siguiente) => {
    const elemento = tira.current;
    if (!activo || !elemento || puntos[siguiente] === undefined) return;
    destino.current = puntos[siguiente];
    setIndice(siguiente);
    elemento.scrollTo({ left: destino.current, behavior: reducido ? 'instant' : 'smooth' });
  }, [tira, activo, puntos, reducido]);

  const mover = paso => irA(Math.max(0, Math.min(total - 1, indice + paso)));
  const sincronizar = () => {
    const actual = tira.current.scrollLeft;
    if (destino.current !== null) {
      if (Math.abs(actual - destino.current) <= 2) destino.current = null;
      else return;
    }
    setIndice(cercano(puntos, actual));
  };
  const interrumpirDesplazamiento = () => { destino.current = null; };

  const alternarAutomatico = () => {
    setPreferenciaAutomatica(!automatico);
    if (!automatico) setConFoco(false);
  };

  useEffect(() => {
    if (!activo || !automatico || !visible || !pestanaVisible || conMouse || conFoco) return;
    const reloj = window.setTimeout(() => {
      if (indice === 0) sentido.current = 1;
      else if (indice === total - 1) sentido.current = -1;
      irA(indice + sentido.current);
    }, INTERVALO_MS);
    return () => window.clearTimeout(reloj);
  }, [activo, automatico, visible, pestanaVisible, conMouse, conFoco, indice, total, irA]);

  return { activo, automatico, alternarAutomatico, indice, total, mover, irA, sincronizar,
    interrumpirDesplazamiento, setConMouse, setConFoco };
}
