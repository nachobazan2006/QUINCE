import { useCallback, useEffect, useRef, useState } from 'react';

const INTERVALO_MS = 6000;
const cercano = (puntos, actual) => puntos.reduce((mejor, punto, indice) =>
  Math.abs(punto - actual) < Math.abs(puntos[mejor] - actual) ? indice : mejor, 0);

export default function useCarruselEscritorio(tira, habilitado, cantidad) {
  const [puntos, setPuntos] = useState([]);
  const [indice, setIndice] = useState(0);
  const [reducido, setReducido] = useState(true);
  const [visible, setVisible] = useState(false);
  const [pestanaVisible, setPestanaVisible] = useState(false);
  const [conMouse, setConMouse] = useState(false);
  const [conFoco, setConFoco] = useState(false);
  const [manual, setManual] = useState(false);
  const destino = useRef(null);
  const total = puntos.length;
  const activo = habilitado && total > 1;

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

  const irA = useCallback((siguiente, porUsuario = true) => {
    const elemento = tira.current;
    if (!activo || !elemento || puntos[siguiente] === undefined) return;
    if (porUsuario) setManual(true);
    destino.current = puntos[siguiente];
    setIndice(siguiente);
    // Al reiniciar la vuelta no atravesamos todas las posiciones en reversa.
    const vuelta = Math.abs(siguiente - indice) === total - 1;
    elemento.scrollTo({ left: destino.current, behavior: reducido || vuelta ? 'instant' : 'smooth' });
  }, [tira, activo, puntos, indice, total, reducido]);

  const mover = paso => irA((indice + paso + total) % total);
  const sincronizar = () => {
    const actual = tira.current.scrollLeft;
    if (destino.current !== null) {
      if (Math.abs(actual - destino.current) <= 2) destino.current = null;
      else return;
    }
    setIndice(cercano(puntos, actual));
  };
  const pasarAManual = () => {
    destino.current = null;
    setManual(true);
  };

  useEffect(() => {
    if (!activo || reducido || !visible || !pestanaVisible || conMouse || conFoco || manual) return;
    const reloj = window.setTimeout(() => irA((indice + 1) % total, false), INTERVALO_MS);
    return () => window.clearTimeout(reloj);
  }, [activo, reducido, visible, pestanaVisible, conMouse, conFoco, manual, indice, total, irA]);

  return { activo, indice, total, mover, irA, sincronizar, pasarAManual, setConMouse, setConFoco };
}
