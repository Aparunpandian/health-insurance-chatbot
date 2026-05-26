/**
 * Recommendation Routes
 * Defines API endpoints for recommendation functionality
 */

const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendationController');

/**
 * @route   GET /api/recommendation/:sessionId
 * @desc    Get product recommendation for a session
 * @access  Public
 */
router.get('/:sessionId', recommendationController.getRecommendation.bind(recommendationController));

/**
 * @route   GET /api/recommendation/products/all
 * @desc    Get all available products
 * @access  Public
 */
router.get('/products/all', recommendationController.getAllProducts.bind(recommendationController));

/**
 * @route   POST /api/recommendation/compare
 * @desc    Compare multiple products
 * @access  Public
 * @body    { sessionId: string, productIds: string[] }
 */
router.post('/compare', recommendationController.compareProducts.bind(recommendationController));

/**
 * @route   POST /api/recommendation/direct
 * @desc    Get recommendation without session (direct customer data)
 * @access  Public
 * @body    { customer: {...} }
 */
router.post('/direct', recommendationController.getDirectRecommendation.bind(recommendationController));

module.exports = router;

// Made with Bob
