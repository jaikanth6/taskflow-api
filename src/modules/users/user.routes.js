const { Router } = require('express');
const userController = require('./user.controller');
const auth = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const userValidation = require('./user.validation');

const router = Router();

/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     tags: [Users]
 *     summary: Get current user profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile
 *       401:
 *         description: Unauthorized
 *   patch:
 *     tags: [Users]
 *     summary: Update current user profile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated profile
 */
router.get('/me', auth, userController.getMe);
router.patch('/me', auth, validate(userValidation.updateProfile), userController.updateMe);

module.exports = router;
