import { AppDataSource } from "../data-source.js";
import { User } from "../entities/User.js";
import { Juego } from "../entities/Juego.js";
import { HttpError } from "../errors.js";

const repo = () => AppDataSource.getRepository(User);

export async function findAll(userId){
    const user = await repo().findOne({
        where:{
            id: userId
        },
        relations:{
            deseos: true
        },
    });
    return user.deseos;
}

export async function add(userId, juegoId) {
    const juego = await AppDataSource.getRepository(Juego).findOneBy({ id: juegoId});

    if(!juego) throw new HttpError(404, `No existe el juego ${juegoId}`);
    const user = await repo().findOne({
        where:{
            id: userId
        },
        relations:{
            deseos: true
        },
    });
    if (!user.deseos.some(j => j.id === juegoId)){
        user.deseos.push(juego);
        await repo().save(user);
    }
}

export async function remove(userId, juegoId){
    const user = await repo().findOne({
        where:{
            id: userId
        },
        relations:{
            deseos: true
        },
    });
    user.deseos = user.deseos.filter(j => j.id !== juegoId);
    await repo().save(user);
}