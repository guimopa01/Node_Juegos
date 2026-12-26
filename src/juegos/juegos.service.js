import { AppDataSource, isUniqueViolation } from '../data-source.js';
import { Genero } from '../entities/Genero.js';
import { Juego } from '../entities/Juego.js';
import { HttpError } from '../errors.js';

const repo = () => AppDataSource.getRepository(Juego);

async function save(juego) {
  try {
    return await repo().save(juego);
  } catch (e) {
    if (isUniqueViolation(e)) throw new HttpError(409, 'Ya existe un juego con ese título');
    throw e;
  }
}

const Sin_estadisticas = { notaMedia: null, numJugadores: 0};

async function estadisticas(ids) {
  return new Map();
}

/*busca todos los juegos ordenados por el titulo
aplica las filtros de titulo o genero si existen
y se añade a cada juegos sus stats*/
export async function findAll({ q, genero_id, plataformaId} = {}){
  const qb = repo()
    .createQueryBuilder('j')
    .leftJoinAndSelect('j.genero', 'g')
    .orderBy('j.titulo', 'ASC');
  if (q) qb.andWhere('j.titulo LIKE :q', {q: `%${q}%`});
  if (genero_id) qb.andWhere('g.id = :generoId', { genero_id });

  const juegos = await qb.getMany();
  const stats = await estadisticas(juegos.map((j) => j.id));
  return juegos.map((j) => Object.assign(j, stats.get(j.id) ?? Sin_estadisticas));
}

/* busca el genero por su id para asignarlo al juego
si no tiene devuelve null y si tiene lo devuelve
*/
async function findGenero(genero_id){
  if(genero_id === null) return null;
  const genero = await AppDataSource.getRepository(Genero).findOneBy({id:genero_id});
  if(!genero) throw new HttpError(400, `No existe el genero ${genero_id}`);
  return genero;
}

// busca un juego con su genero
export async function findOne(id){
  const juego = await repo().findOne({where:{id}, relations: {genero: true}});
  if (!juego) throw new HttpError(404, `No existe el juego ${id}`);
  return juego;
}

export async function detalle(id) {
  const juego = await findOne(id);
  return Object.assign(juego, Sin_estadisticas, { resenas: [] });
// modificar en la FASE 5
}

export async function remove(id) {
  const juego = await findOne(id);
  await repo().remove(juego);
}

export async function create({ titulo, anio = null, descripcion = null, genero_id = null}){
  const juego = new Juego(titulo);
  juego.anio = anio;
  juego.descripcion = descripcion;
  juego.genero = await findGenero(genero_id);
  return save(juego);
}

export async function update (id,{genero_id, plataformaIds, ...data}){
  const juego = await findOne(id);
  Object.assign(juego, data);
  if (genero_id !== undefined) juego.genero = await findGenero(genero_id);
  return save(juego);
}

