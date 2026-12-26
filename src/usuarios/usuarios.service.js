import { AppDataSource } from '../data-source.js';
import { Entrada } from '../entities/Entrada.js';
import { User } from '../entities/User.js';
import { HttpError } from '../errors.js';

export async function findPerfil(id) {
  const usuario = await AppDataSource
    .getRepository(User).findOne({
         where: { id },
        select: { 
            id: true, 
            name: true },
  });

  if (!usuario) throw new HttpError(404, `No existe el usuario ${id}`);
  const entradas = await AppDataSource
    .getRepository(Entrada).find({
    where: { 
        user: { id }, 
        estado: 'completado' },
    relations: { 
        juego: true },
    order: { 
        updatedAt: 'DESC' },
  });

  return {
    id: usuario.id,
    nombre: usuario.name,
    totalCompletados: entradas.length,
    juegos: entradas.map((entrada) => ({
      id: entrada.juego.id,
      titulo: entrada.juego.titulo,
    })  
    ),
  };
}