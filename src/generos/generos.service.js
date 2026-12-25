import { AppDataSource, isUniqueViolation } from '../data-source.js';
import { Genero } from '../entities/Genero.js';
import { Juego } from '../entities/Juego.js';
import { HttpError } from '../errors.js';

const repo = () => AppDataSource.getRepository(Genero);

async function save(genero) {
  try {
    return await repo().save(genero);
  } catch (e) {
    if (isUniqueViolation(e)) throw new HttpError(409, 'Ya existe un género con ese nombre');
    throw e;
  }
}

// consulta todos los genero ordenados junto a la cantidad de juegos que tiene ese genero
export async function findAll(){
  const rows = await repo()
    .createQueryBuilder('g')
    .leftJoin('g.juegos', 'j')
    .select('g.id', 'id')
    .addSelect('g.nombre', 'nombre')
    .addSelect('COUNT(j.id)', 'numJuegos')
    .groupBy('g.id')
    .orderBy('g.nombre', 'ASC')
    .getRawMany();
    return rows.map((r) => ({ ...r, numJuegos: Number(r.numJuegos)}));
}

// busca un genero por su id (si tiene juegos los carga por el withjuegos)
export async function findOne(id, { withJuegos = false}= {}) {
  const genero= await repo().findOne({ 
    where: {id}, 
    relations: {juegos: withJuegos}});
  if (!genero) throw new HttpError(404, `No existe el genero ${id}`);
  return genero;
}

export function create({ nombre }) {
  return save(new Genero(nombre));
}

export async function update(id, data) {
  const genero = await findOne(id);
  Object.assign(genero, data);
  return save(genero);
}

// busca el genero por su id, comprueba cuantos juegos tiene asociados y si tiene lanza error
export async function remove(id) {
  const genero = await findOne(id);
  const count = await AppDataSource.getRepository(Juego).countBy({genero: {id}});
  if (count > 0) throw new HttpError(409, `No se puede borrar: el genero tiene ${count} juegos`);
  await repo().remove(genero);
}
