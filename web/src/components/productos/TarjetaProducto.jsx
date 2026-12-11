import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import ImagenAdaptable from '../common/ImagenAdaptable.jsx';
import { obtenerFotosColeccion } from '../../services/catalogo.js';
import '../../styles/productos.css';

export default function TarjetaProducto({ producto, categoria, coleccionId, nivelTitulo = 3, prioritaria = false,
  sizes = '(min-width: 1024px) 25vw, 50vw', className = '' }) {
  const Titulo = nivelTitulo === 2 ? 'h2' : 'h3';
  const ubicacion = useLocation();
  const [imagenFallida, cambiarImagenFallida] = useState(false);
  const coleccionVisibleId = coleccionId ?? producto.defaultCollectionId;
  const fotos = obtenerFotosColeccion(producto, coleccionVisibleId);
  const foto = fotos?.image ?? producto.image;
  const mantenerContexto = fotos || (producto.defaultCollectionId && producto.categoryIds.includes(coleccionVisibleId));
  const coleccion = mantenerContexto ? `?coleccion=${encodeURIComponent(coleccionVisibleId)}` : '';
  const contenido = <>
    {foto && !imagenFallida ? <ImagenAdaptable imagen={foto} prioritaria={prioritaria} sizes={sizes}
      onError={() => cambiarImagenFallida(true)} />
      : <p className="imagen-producto-pendiente">Imagen no disponible</p>}
    <Titulo title={producto.name}>{producto.name}</Titulo>
    <p>{categoria?.name}</p>
  </>;
  return <article className={`tarjeta-producto ${className}`} data-producto={producto.id}>
    {producto.slug ? <Link to={`/productos/${encodeURIComponent(producto.slug)}${coleccion}`}
      state={{ desdeListado: `${ubicacion.pathname}${ubicacion.search}${ubicacion.hash}` }}>{contenido}</Link> : contenido}
  </article>;
}
