import { Router } from 'express';
import * as applicationController from '../controllers/application.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody, validateQuery } from '../middleware/validate.middleware.js';
import {
  createApplicationSchema,
  listQuerySchema,
  updateApplicationSchema,
} from '../validators/application.validator.js';

const router = Router();

// Every application route needs a logged-in user.
router.use(requireAuth);

router
  .route('/')
  .get(validateQuery(listQuerySchema), applicationController.list)
  .post(validateBody(createApplicationSchema), applicationController.create);

// Must be registered before "/:id", otherwise "stats" would be treated as an id.
router.get('/stats', applicationController.stats);

router
  .route('/:id')
  .get(applicationController.getOne)
  .patch(validateBody(updateApplicationSchema), applicationController.update)
  .delete(applicationController.remove);

export default router;
