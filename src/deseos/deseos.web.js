import { Router } from 'express';
import { parseId } from '../validation.js';
import * as service from './deseos.service.js';

const router = Router();

router.get('/', async (req, res) => {
    res.render('deseos/index',{
        title: 'Lista de deseos',
        juegos: await service.findAll(req.user.id),
    });
});

router.post('/', async(req, res) =>{
    await service.add(req.user.id, parseId(req.body.juegoId));
    res.redirect('/deseos');
});

router.post('/:id/delete', async (req, res) =>{
    await service.remove(req.user.id, parseId(req.params.id));
    res.redirect('/deseos');
});
export default router;