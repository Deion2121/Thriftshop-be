import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getAddresses, createAddress, updateAddress, deleteAddress, setDefault } from '../controllers/address.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getAddresses);
router.post('/', createAddress);
router.put('/:id', updateAddress);
router.delete('/:id', deleteAddress);
router.put('/:id/default', setDefault);

export default router;
