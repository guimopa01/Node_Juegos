import { AppDataSource } from '../data-source.js';
import { Entrada } from '../entities/Entrada.js';
import { User } from '../entities/User.js';
import { HttpError } from '../errors.js';
import { In } from 'typeorm';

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

export function findAll(){
  return AppDataSource.getRepository(User).find({
    select:{
      id: true,
      name: true,
    },
    order:{
      name: 'ASC',
    },
  });
}

export async function follow(userId, seguidoId){
  if(userId === seguidoId) throw new HttpError(400, 'No te puedes seguir a ti mismo')
  const repo = AppDataSource.getRepository(User);
  const user = await repo.findOne({
    where:{
      id: userId
    },
    relations:{
      siguiendo: true
    },
  });
  const seguido = await repo.findOneBy({ id: seguidoId});

  if(!seguido) throw new HttpError(404, `No existe el user ${seguidoId}`);
  if(!user.siguiendo.some(u => u.id === seguidoId)){
    user.siguiendo.push(seguido);
    await repo.save(user);
  }
}

export async function unfollow(userId, seguidoId){
  const repo = AppDataSource.getRepository(User);
  const user = await repo.findOne({
    where:{
      id: userId
    },
    relations:{
      siguiendo: true
    },
  });
  user.siguiendo = user.siguiendo.filter(u => u.id !== seguidoId);
  await repo.save(user);
}

export async function comprobarSeguimiento(userId, seguidoId){
   const repo = AppDataSource.getRepository(User);
    const user = await repo.findOne({
      where:{
        id: userId
      },
      relations:{
        siguiendo: true
      },
    });
    return user.siguiendo.some(u => u.id === seguidoId);
}

export async function actividad(userId){
  const repo = AppDataSource.getRepository(User);
  const user = await repo.findOne({
      where:{
        id: userId
      },
      relations:{
        siguiendo: true
      },
    });
    const ids = user.siguiendo.map(u => u.id);
    if(ids.length === 0) return [];
    return AppDataSource.getRepository(Entrada).find({
      where: {
        user: {
          id: In(ids)
        }
      },
      relations:{
        user: true,
        juego: true,
      },
      order:{
        updatedAt: 'DESC',
      },
      take: 10,
    })
}