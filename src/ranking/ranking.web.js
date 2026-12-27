import { Router } from 'express';
import * as service from './ranking.service.js';

const router = Router();

router.get('/', async (req, res) => {
  res.render('ranking/index', {
    title: 'Ranking',
    mejorValorados: await service.mejorValorados(),
    masJugados: await service.masJugados(),
    masPopulares: await service.masPopulares(),
    generosMasJugados: await service.generosMasJugados(),
    usersCompletados: await service.usersCompletados(),
  });
});

export default router;
