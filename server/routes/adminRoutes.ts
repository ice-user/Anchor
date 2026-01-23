// Assume this file is server/routes/adminRoutes.ts
import express from 'express';
import { isAdmin } from '../middleware/authMiddleware'; // RBAC middleware
import * as adminController from '../controllers/adminController'; // Admin controllers
import { api } from '@shared/routes'; // Shared API route definitions

const router = express.Router();

// --- Admin Routes ---
// GET /api/admin/users - Get all users (protected by isAdmin)
router.get(api.admin.users.list.path, isAdmin, adminController.getAllUsers);

// PUT /api/admin/users/:userId/role - Update a user's role (protected by isAdmin)
router.put(api.admin.users.updateRole.path, isAdmin, adminController.updateUserRole);

export default router;
