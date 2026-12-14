import express from 'express';
import { getLivenessHealth, getReadinessHealth } from '../controllers/healthController.js';

const router = express.Router();

router.get('/health', getLivenessHealth);
router.get('/health/ready', getReadinessHealth);

export default router;
