import { AppDataSource, isUniqueViolation } from '../data-source.js';
import { Plataforma } from '../entities/Plataforma.js';
import { HttpError, todo } from '../errors.js';

const repo = () => AppDataSource.getRepository(Plataforma);

async function save(plataforma) {
  try {
    return await repo().save(plataforma);
  } catch (e) {
    if (isUniqueViolation(e)) throw new HttpError(409, 'Ya existe una plataforma con ese nombre');
    throw e;
  }
}

// llamada al repositorio para buscar todas las plataformas y ordenarlas por nombre de forma ascendente
export function findAll() {
  return repo().find({ order: { nombre: 'ASC' } });
}

// se guarda en plataforma la busqueda de un id en concreto 
// en caso de que no exista sale un mensaje de que no existe y en caso contrario lo devuelve
export async function findOne(id) {
  const plataforma = await repo().findOneBy({ id });
  if (!plataforma) throw new HttpError(404, `No existe la plataforma ${id}`);
  return plataforma;
}

export async function findByIds(ids) {
  todo('fase 3');
}

export function create({ nombre }) {
  return save(new Plataforma(nombre));
}

// utiliza la funciona de encontrar un id en concreto
// copio los datos nuevos en el objeto que acabo de buscar y guardo los cambios
export async function update(id, data) {
  const plataforma = await findOne(id);
  Object.assign(plataforma, data);
  return save(plataforma);
}

//utiliza la funcion de encontrar un id en concreto y cuando lo encuentra se accede al repositorio para borrarlo
export async function remove(id) {
  const plataforma = await findOne(id);
  await repo().remove(plataforma);
}