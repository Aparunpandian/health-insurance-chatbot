/**
 * Chat Controller
 * Handles HTTP requests for chat interactions
 */

const sessionService = require('../services/sessionService');
const chatService = require('../services/chatService');
const { v4: uuidv4 } = require('uuid');

class ChatController {
  /**
   * Initialize a new chat session
   * POST /api/chat/init
   */
  initChat(req, res) {
    try {
      const sessionId = uuidv4();
      const session = sessionService.createSession(sessionId);
      const welcomeMessage = chatService.initializeConversation(session);

      res.status(200).json({
        success: true,
        sessionId: sessionId,
        ...welcomeMessage
      });
    } catch (error) {
      console.error('[ChatController] Error initializing chat:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to initialize chat session'
      });
    }
  }

  /**
   * Process user message
   * POST /api/chat/message
   * Body: { sessionId, message }
   */
  sendMessage(req, res) {
    try {
      const { sessionId, message } = req.body;

      // Validate request
      if (!sessionId || !message) {
        return res.status(400).json({
          success: false,
          error: 'Session ID and message are required'
        });
      }

      // Get session
      const session = sessionService.getSession(sessionId);
      if (!session) {
        return res.status(404).json({
          success: false,
          error: 'Session not found or expired. Please start a new conversation.'
        });
      }

      // Process the message
      const result = chatService.processInput(session, message);

      // Update session
      sessionService.updateSession(sessionId, session);

      res.status(200).json({
        success: true,
        sessionId: sessionId,
        ...result
      });
    } catch (error) {
      console.error('[ChatController] Error processing message:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process message'
      });
    }
  }

  /**
   * Get conversation history
   * GET /api/chat/history/:sessionId
   */
  getHistory(req, res) {
    try {
      const { sessionId } = req.params;

      const session = sessionService.getSession(sessionId);
      if (!session) {
        return res.status(404).json({
          success: false,
          error: 'Session not found'
        });
      }

      res.status(200).json({
        success: true,
        sessionId: sessionId,
        messages: session.conversation.messages,
        currentState: session.conversation.currentState,
        progress: session.conversation.getProgress()
      });
    } catch (error) {
      console.error('[ChatController] Error getting history:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve conversation history'
      });
    }
  }

  /**
   * Get customer profile summary
   * GET /api/chat/profile/:sessionId
   */
  getProfile(req, res) {
    try {
      const { sessionId } = req.params;

      const session = sessionService.getSession(sessionId);
      if (!session) {
        return res.status(404).json({
          success: false,
          error: 'Session not found'
        });
      }

      res.status(200).json({
        success: true,
        sessionId: sessionId,
        profile: session.customer.toJSON(),
        isComplete: session.customer.isComplete(),
        completionPercentage: session.customer.getCompletionPercentage()
      });
    } catch (error) {
      console.error('[ChatController] Error getting profile:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve customer profile'
      });
    }
  }

  /**
   * Reset/delete a session
   * DELETE /api/chat/session/:sessionId
   */
  resetSession(req, res) {
    try {
      const { sessionId } = req.params;

      const deleted = sessionService.deleteSession(sessionId);
      
      if (deleted) {
        res.status(200).json({
          success: true,
          message: 'Session reset successfully'
        });
      } else {
        res.status(404).json({
          success: false,
          error: 'Session not found'
        });
      }
    } catch (error) {
      console.error('[ChatController] Error resetting session:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to reset session'
      });
    }
  }

  /**
   * Get session statistics
   * GET /api/chat/stats
   */
  getStats(req, res) {
    try {
      const stats = sessionService.getStatistics();
      
      res.status(200).json({
        success: true,
        statistics: stats
      });
    } catch (error) {
      console.error('[ChatController] Error getting stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve statistics'
      });
    }
  }
}

module.exports = new ChatController();

// Made with Bob
