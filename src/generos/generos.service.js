import { AppDataSource, isUniqueViolation } from '../data-source.js';
import { Genero } from '../entities/Genero.js';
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

// TODO fase 2: contar los juegos de cada género con QueryBuilder + leftJoin
export function findAll() {
  return repo().find({ order: { nombre: 'ASC' } });
}

// TODO fase 2: aceptar { withJuegos = false } para cargar los juegos del género
export async function findOne(id) {
  const genero = await repo().findOneBy({ id });
  if (!genero) throw new HttpError(404, `No existe el género ${id}`);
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

// TODO fase 2: comprobar si tiene juegos antes de borrar y lanzar 409
export async function remove(id) {
  const genero = await findOne(id);
  await repo().remove(genero);
}
