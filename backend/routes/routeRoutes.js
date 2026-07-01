const { Router } = require('express');
const { getRoutes, createRoute, deleteRoute } = require('../controllers/routeController');

const router = Router();

router.get('/', getRoutes);
router.post('/', createRoute);
router.delete('/:id', deleteRoute);

module.exports = router;
