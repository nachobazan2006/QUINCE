import TarjetaProducto from './TarjetaProducto.jsx';
import { obtenerCategoriaPrincipal } from '../../services/catalogo.js';

export default function GrillaProductos({ productos, categoria, categorias }) {
  return <div className="grilla-productos">
    {productos.map((producto, indice) => {
      const coleccionId = categoria?.id ?? producto.defaultCollectionId;
      const categoriaVisible = categoria ?? categorias?.find(item => item.id === coleccionId)
        ?? obtenerCategoriaPrincipal(producto, categorias ?? []);
      return <TarjetaProducto key={producto.id} producto={producto}
        categoria={categoriaVisible} coleccionId={coleccionId} nivelTitulo={2} prioritaria={indice < 2} />;
    })}
  </div>;
}
