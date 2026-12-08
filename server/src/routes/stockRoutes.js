import express from 'express';
import {
  stockIn,
  stockOut,
  getTransactions
} from '../controllers/stockController.js';

const router = express.Router();

router.post('/in', stockIn);
router.post('/out', stockOut);
router.get('/transactions', getTransactions);

export default router;

