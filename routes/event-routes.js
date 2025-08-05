import express from 'express';
import { 
  getAllEvents, 
  getEventById, 
  createEvent, 
  updateEvent, 
  deleteEvent,
  registerForEvent,
  getUserRegistrations,
  getAllRegistrations,
  getAllLocations,
  createLocation
} from '../controller/event-management-controller.js';
import { authenticateToken, requireAdmin, requireUser } from '../middleware/auth-middleware.js';

const router = express.Router();

router.get('/', getAllEvents); 
router.get('/:id', getEventById); 
router.get('/locations/all', getAllLocations); 
router.post('/', authenticateToken, requireAdmin, createEvent); 
router.put('/:id', authenticateToken, requireAdmin, updateEvent);
router.delete('/:id', authenticateToken, requireAdmin, deleteEvent); 
router.post('/:id/register', authenticateToken, requireUser, registerForEvent); 
router.get('/registrations/user', authenticateToken, requireUser, getUserRegistrations); 
router.get('/admin/registrations', authenticateToken, requireAdmin, getAllRegistrations); 
router.post('/locations', createLocation);

export default router;