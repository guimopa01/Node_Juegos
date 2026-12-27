import { AppDataSource, isUniqueViolation } from '../data-source.js';
import { Genero } from '../entities/Genero.js';
import { Juego } from '../entities/Juego.js';
import { HttpError } from '../errors.js';
import { Entrada } from '../entities/Entrada.js';
import { IsNull, Not } from 'typeorm';
import { borrarPortada } from './juegos.upload.js';
import * as plataformas from '../plataformas/plataformas.service.js'
import { Etiqueta } from '../entities/Etiqueta.js';

const repo = () => AppDataSource.getRepository(Juego);

const Juegos_por_pagina = 12;

async function buscadorEtiquetas(texto) {
  if(!texto) return [];
  const nombres = [...new Set(
    texto.split(',')
    .map(nombre => nombre.trim().toLowerCase())
    .filter(nombre => nombre !== '')
  )];
  const repoEtiquetas = AppDataSource.getRepository(Etiqueta);
  const etiquetas = [];

  for (const nombre of nombres){
    let etiqueta = await repoEtiquetas.findOneBy({ nombre });
    if(!etiqueta){
      etiqueta = new Etiqueta(nombre);
      etiqueta = await repoEtiquetas.save(etiqueta);
    }
    etiquetas.push(etiqueta);
  }
  return etiquetas;
}

async function save(juego) {
  try {
    return await repo().save(juego);
  } catch (e) {
    if (isUniqueViolation(e)) throw new HttpError(409, 'Ya existe un juego con ese título');
    throw e;
  }
}

export async function setPortada(id, fichero) {
  const juego = await findOne(id);
  const anterior = juego.portada;
  juego.portada = fichero;
  await repo().save(juego);
  await borrarPortada(anterior);
  return juego;
}

export async function quitarPortada(id) {
  const juego = await findOne(id);
  const anterior = juego.portada;
  juego.portada = null;
  await repo().save(juego);
  await borrarPortada(anterior);
  return juego;
}

const Sin_estadisticas = { notaMedia: null, numJugadores: 0};

async function estadisticas(ids) {
  if (ids.length === 0) return new Map();
  const rows = await AppDataSource.getRepository(Entrada)
    .createQueryBuilder('e')
    .innerJoin('e.juego', 'j')
    .select('j.id', 'id')
    .addSelect('ROUND(AVG(e.nota), 1)', 'notaMedia')
    .addSelect('COUNT(e.id)', 'numJugadores')
    .where('j.id IN (:...ids)', { ids })
    .groupBy('j.id')
    .getRawMany();
  return new Map(rows.map((r) => [r.id, { 
    notaMedia: r.notaMedia === null ? null : Number(r.notaMedia),
    numJugadores: Number(r.numJugadores),
   }]));
}

/*busca todos los juegos ordenados por el titulo
aplica las filtros de titulo o genero si existen
y se añade a cada juegos sus stats
Se añade plataformas al catalogo y se usan 2 join para que 
al filtrar una plataforma no desaparezcan las otras*/
export async function findAll({ q, generoId, plataformaId, orden = 'titulo' } = {}, { pagina } = {},){
  const ordenar = {
    titulo: { 'j.titulo': 'ASC' },
    anio_desc: { 'j.anio': 'DESC' },
    anio_asc: { 'j.anio': 'ASC' },
  };
  const order = ordenar[orden] ?? ordenar.titulo;
  const qb = repo()
    .createQueryBuilder('j')
    .leftJoinAndSelect('j.genero', 'g')
    .leftJoinAndSelect('j.plataformas', 'p')
    .orderBy(order)
    .addOrderBy('p.nombre', 'ASC');
  if (q) qb.andWhere('j.titulo LIKE :q', {q: `%${q}%`});
  if (generoId) qb.andWhere('g.id = :generoId', { generoId });
  if (plataformaId) qb. innerJoin('j.plataformas', 'pf', 'pf.id = :plataformaId', { plataformaId });

  if (pagina !== undefined) {
    const todos = await qb.getMany();
    const total = todos.length;
    const juegos = todos.slice(
      (pagina - 1) * Juegos_por_pagina,
      pagina * Juegos_por_pagina
    );
    const stats = await estadisticas(juegos.map((j) => j.id));
    return {
      juegos: juegos.map((j) => Object.assign(j, stats.get(j.id) ?? Sin_estadisticas)),
      total,
      paginas: Math.max(1, Math.ceil(total / Juegos_por_pagina)),
    };
  }
  const juegos = await qb.getMany();
  const stats = await estadisticas(juegos.map((j) => j.id));
  return juegos.map((j) => Object.assign(j, stats.get(j.id) ?? Sin_estadisticas));}

  export function findPaginacion(filtros = {}) {
    const { pagina = 1, ...criterios} = filtros;
    return findAll(criterios, { pagina });
  }

/* busca el genero por su id para asignarlo al juego
si no tiene devuelve null y si tiene lo devuelve
*/
async function findGenero(generoId){
  if(generoId === null) return null;
  const genero = await AppDataSource.getRepository(Genero).findOneBy({id:generoId});
  if(!genero) throw new HttpError(400, `No existe el genero ${generoId}`);
  return genero;
}

// busca un juego con su genero y plataformas ordenadas por nombre
export async function findOne(id){
  const juego = await repo().findOne({
    where:{id}, 
    relations: {
      genero: true, 
      plataformas: true,
      etiquetas: true
    },
      order: { 
        plataformas: {
          nombre: 'ASC'}},
});
  if (!juego) throw new HttpError(404, `No existe el juego ${id}`);
  return juego;
}

export async function detalle(id, userId = null) {
  const juego = await findOne(id);
  const stats = (await estadisticas([id])).get(id) ?? Sin_estadisticas;
  const entradas = await AppDataSource.getRepository(Entrada).find({
    where: { juego: { id }, resena: Not(IsNull()) },
    relations: { user: true, likes: true },
    order: { updatedAt: 'DESC' },
  });
  const resenas = entradas.map((e) => {
    const likes = e.likes ?? [];
    return {
    id: e.id,
    autor: e.user.nombre,
    estado: e.estado,
    nota: e.nota,
    horas: e.horas,
    resena: e.resena,
    fecha: e.updatedAt,
    contLikes: likes.length,
    likeInvalido: Boolean(userId && e.user?.id === userId),
    like: Boolean(userId && likes.some((u) => u.id === userId)),
    };
  })
  return Object.assign(juego, stats, { resenas });
}

export async function remove(id) {
  const juego = await findOne(id);
  await repo().remove(juego);
  await borrarPortada(juego.portada);
}

export async function create({ titulo, anio = null, descripcion = null, generoId = null, plataformaIds = [], etiquetasTexto = ''}){
  const juego = new Juego(titulo);
  juego.anio = anio;
  juego.descripcion = descripcion;
  juego.genero = await findGenero(generoId);
  juego.plataformas = await plataformas.findByIds(plataformaIds);
  juego.etiquetas = await buscadorEtiquetas(etiquetasTexto);
  return save(juego);
}

export async function update (id,{generoId, plataformaIds, etiquetasTexto, ...data}){
  const juego = await findOne(id);
  Object.assign(juego, data);
  if (generoId !== undefined) juego.genero = await findGenero(generoId);
  if (plataformaIds !== undefined) juego.plataformas = await plataformas.findByIds(plataformaIds);
  if (etiquetasTexto !== undefined) juego.etiquetas = await buscadorEtiquetas(etiquetasTexto);
  return save(juego);
}

