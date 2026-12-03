import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { obtenerFotosColeccion, obtenerImagenesDetalle, obtenerProductosColeccion } from '../src/services/catalogo.js';

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = async nombre => JSON.parse(await fs.readFile(path.join(web, `public/data/${nombre}.json`), 'utf8'));
const { products: productos } = await leer('products');
const { categories: categorias } = await leer('categories');
const inicio = await leer('home');
const ids = new Set();
const slugs = new Set();
const imagenes = new Map();
const camperasConFotoCompartida = [
  'campera-canguro-c-corte-RANGLAN-rugby',
  'campera-canguro-c-corte-RANGLAN-training',
];
for (const producto of productos) {
  assert(!ids.has(producto.id), `ID repetido: ${producto.id}`);
  assert(!slugs.has(producto.slug), `Slug repetido: ${producto.slug}`);
  assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(producto.slug));
  assert(producto.name && producto.categoryIds.length);
  assert(producto.categoryIds.every(id => categorias.some(categoria => categoria.id === id)));
  assert(producto.image?.alt && producto.image.width > 0 && producto.image.height > 0);
  const fotoPrevia = imagenes.get(producto.image.src);
  if (fotoPrevia) {
    assert.deepEqual([fotoPrevia, producto.id].sort(), [...camperasConFotoCompartida].sort(),
      `Foto reutilizada sin autorización: ${producto.image.src}`);
  }
  assert(Array.isArray(producto.gallery));
  ids.add(producto.id); slugs.add(producto.slug); imagenes.set(producto.image.src, producto.id);
  const fotosColeccion = Object.entries(producto.collectionPhotos ?? {});
  for (const [id, fotos] of fotosColeccion) {
    assert(producto.categoryIds.includes(id));
    assert(fotos.gallery.length);
    assert.deepEqual(fotos.image, fotos.gallery[0]);
  }
  for (const imagen of [producto.image, ...producto.gallery,
    ...fotosColeccion.flatMap(([, fotos]) => [fotos.image, ...fotos.gallery])]) {
    assert(imagen.src.startsWith('images/') && !imagen.src.includes('..'));
    await fs.access(path.join(web, 'public', imagen.src));
    for (const variante of imagen.variants ?? []) {
      await fs.access(path.join(web, 'public', variante.src));
    }
  }
}
assert(inicio.featuredProductIds.every(id => ids.has(id)));
assert.equal(new Set(inicio.featuredProductIds).size, inicio.featuredProductIds.length);
const rugby = obtenerProductosColeccion(productos, categorias, 'rugby');
assert(rugby.length >= 8, 'Se conservan las ocho prendas iniciales de Rugby');
assert.equal(rugby[0].id, 'camiseta-rugby-oldies');
assert.equal(rugby[7].id, 'medias-largas');
assert(obtenerProductosColeccion(productos, categorias, 'futbol').length >= 1);
assert(obtenerProductosColeccion(productos, categorias, 'hockey-femenino').length >= 2);
assert(obtenerProductosColeccion(productos, categorias, 'urban').length >= 1);
assert(obtenerProductosColeccion(productos, categorias, 'training').length > 0);
assert.equal(obtenerProductosColeccion(productos, categorias, 'sports').length,
  productos.filter(p => p.categoryIds.some(id => categorias.some(c => c.id === id && c.parentId === 'sports'))).length);
const polleraConVariantes = productos.find(producto => producto.id === 'pollera-hockey-con-calza');
assert.deepEqual(polleraConVariantes?.colorVariants?.map(variante => variante.id), ['roja', 'blanca-camuflada']);
assert.equal(polleraConVariantes.colorVariants[1].gallery.length, 3);
for (const producto of productos.filter(item => item.id !== 'pollera-hockey-con-calza')) {
  assert.equal(producto.colorVariants, undefined, `No se agregan variantes a ${producto.id}`);
}
const camperon = productos.find(producto => producto.id === 'camperon');
assert.deepEqual(camperon?.categoryIds, ['futbol', 'rugby', 'hockey-femenino', 'hockey-masculino']);
assert.equal(camperon.gallery.length, 3);
assert.equal(productos.filter(producto => producto.gallery.some(imagen => imagen.src.includes('sin-escudos-'))).length, 24);
const buscar = id => productos.find(producto => producto.id === id);
const nav = await leer('navigation');
const deportes = categorias.find(categoria => categoria.id === 'sports');
for (const id of ['basquet', 'running']) {
  const categoria = categorias.find(categoria => categoria.id === id);
  assert.equal(categoria.parentId, 'sports');
  assert(deportes.childIds.includes(id));
  assert(nav.items.find(item => item.id === 'sports').children.some(item => item.href === `/deportes/${id}`));
}
const basquet = obtenerProductosColeccion(productos, categorias, 'basquet');
for (const id of ['camiseta-basquet-basic', 'camiseta-basquet-phoenix', 'short-basquet-hombre',
  'buzo-medio-cierre', 'termica-hombre', 'medias-largas', 'chupin-new-line-hombre']) {
  assert(basquet.some(producto => producto.id === id), `Falta ${id} en Básquet`);
}
const remeraRunningDryFit = buscar('remera-corte-running-dry-fit-hombre');
assert.deepEqual(remeraRunningDryFit.categoryIds, ['running']);
assert.equal(remeraRunningDryFit.gallery.length, 2);
assert.deepEqual(remeraRunningDryFit.gallery[0], remeraRunningDryFit.image);
assert.equal(remeraRunningDryFit.gallery[1].src, 'images/productos/remera-corte-running-dry-fit-hombre-lateral-650.jpg');
assert.deepEqual(buscar('chomba-corte-puma').categoryIds, ['hockey-femenino', 'hockey-masculino', 'institutions']);
for (const id of ['hockey-femenino', 'hockey-masculino', 'institutions']) {
  assert.equal(obtenerProductosColeccion(productos, categorias, id).filter(p => p.id === 'chomba-corte-puma').length, 1);
}
for (const id of ['pantorrilleras', 'remera-corte-dry-fit', 'short-fitness-microfibra-elastizada-hombre']) {
  assert(deportes.childIds.every(deporte => buscar(id).categoryIds.includes(deporte)));
}
const camperaHockey = buscar('camperon');
for (const producto of [camperaHockey, buscar('chomba-corte-puma'), buscar('remera-corte-dry-fit')]) {
  const fotos = obtenerFotosColeccion(producto, 'hockey-femenino');
  assert(fotos, `Faltan fotos de Hockey femenino para ${producto.id}`);
  assert.notEqual(fotos.image.src, producto.image.src);
  assert.equal(obtenerImagenesDetalle({ ...producto, ...fotos })[0].src, fotos.image.src);
  assert.equal(obtenerFotosColeccion(producto, 'hockey-masculino'), null);
  assert.equal(obtenerFotosColeccion(producto, 'institutions'), null);
  assert.equal(obtenerFotosColeccion(producto), null);
}
const [camperaRugby, camperaTraining] = camperasConFotoCompartida.map(buscar);
assert.deepEqual(camperaRugby.image, camperaTraining.image);
assert.deepEqual(camperaRugby.gallery, camperaTraining.gallery);
const chupin = buscar('chupin-new-line-hombre');
assert.deepEqual(chupin.image, chupin.gallery[0]);
assert.match(chupin.image.alt, /vista de costado$/);
// invertimos una copia para comprobar que el filtro no impone un orden propio
assert.equal(obtenerProductosColeccion([...productos].reverse(), categorias, 'rugby')[0].id, rugby.at(-1).id);
console.log(`OK: ${productos.length} productos, IDs y slugs únicos, activos, galerías, destacados, orden y colecciones.`);
