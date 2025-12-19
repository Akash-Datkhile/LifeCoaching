const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const auth = require('../middleware/auth');

// @route   GET /api/program/sessions
// @desc    Get all sessions (Calculates locked status based on user)
// @access  Private
router.get('/sessions', auth, courseController.getSessions);

// @route   POST /api/program/pay
// @desc    Unlock the full course
// @access  Private
router.post('/pay', auth, courseController.processPayment);
// Route: /api/course/reflection
// Submits a reflection for a specific session
router.post('/reflection', auth, courseController.submitReflection);

// Route: /api/course/sessions/:id/complete
// Marks a specific session as completed
router.put('/sessions/:id/complete', auth, courseController.isSessionComplete);

module.exports = router;