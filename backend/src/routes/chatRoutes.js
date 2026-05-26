/**
 * Chat Routes
 * Defines API endpoints for chat functionality
 */

const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

/**
 * @route   POST /api/chat/init
 * @desc    Initialize a new chat session
 * @access  Public
 */
router.post('/init', chatController.initChat.bind(chatController));

/**
 * @route   POST /api/chat/message
 * @desc    Send a message in the conversation
 * @access  Public
 * @body    { sessionId: string, message: string }
 */
router.post('/message', chatController.sendMessage.bind(chatController));

/**
 * @route   GET /api/chat/history/:sessionId
 * @desc    Get conversation history for a session
 * @access  Public
 */
router.get('/history/:sessionId', chatController.getHistory.bind(chatController));

/**
 * @route   GET /api/chat/profile/:sessionId
 * @desc    Get customer profile for a session
 * @access  Public
 */
router.get('/profile/:sessionId', chatController.getProfile.bind(chatController));

/**
 * @route   DELETE /api/chat/session/:sessionId
 * @desc    Reset/delete a chat session
 * @access  Public
 */
router.delete('/session/:sessionId', chatController.resetSession.bind(chatController));

/**
 * @route   GET /api/chat/stats
 * @desc    Get session statistics
 * @access  Public
 */
router.get('/stats', chatController.getStats.bind(chatController));

module.exports = router;

// Made with Bob
