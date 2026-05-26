/**
 * Session Service
 * Manages user sessions and conversation state
 */

const { Conversation } = require('../models/Conversation');
const Customer = require('../models/Customer');

class SessionService {
  constructor() {
    this.sessions = new Map();
    this.TTL = 30 * 60 * 1000; // 30 minutes in milliseconds
    
    // Clean up expired sessions every 5 minutes
    setInterval(() => this.cleanupExpiredSessions(), 5 * 60 * 1000);
  }

  /**
   * Create a new session
   * @param {string} sessionId - Unique session identifier
   * @returns {Object} Session object
   */
  createSession(sessionId) {
    const session = {
      id: sessionId,
      customer: new Customer(),
      conversation: new Conversation(sessionId),
      createdAt: Date.now(),
      lastActivity: Date.now()
    };
    
    this.sessions.set(sessionId, session);
    console.log(`[SessionService] Created new session: ${sessionId}`);
    return session;
  }

  /**
   * Get an existing session
   * @param {string} sessionId - Session identifier
   * @returns {Object|null} Session object or null if not found/expired
   */
  getSession(sessionId) {
    const session = this.sessions.get(sessionId);
    
    if (!session) {
      return null;
    }
    
    // Check if session has expired
    if (Date.now() - session.lastActivity > this.TTL) {
      console.log(`[SessionService] Session expired: ${sessionId}`);
      this.sessions.delete(sessionId);
      return null;
    }
    
    // Update last activity
    session.lastActivity = Date.now();
    return session;
  }

  /**
   * Get or create a session
   * @param {string} sessionId - Session identifier
   * @returns {Object} Session object
   */
  getOrCreateSession(sessionId) {
    let session = this.getSession(sessionId);
    
    if (!session) {
      session = this.createSession(sessionId);
    }
    
    return session;
  }

  /**
   * Update session data
   * @param {string} sessionId - Session identifier
   * @param {Object} data - Data to update
   * @returns {boolean} Success status
   */
  updateSession(sessionId, data) {
    const session = this.getSession(sessionId);
    
    if (!session) {
      console.log(`[SessionService] Session not found: ${sessionId}`);
      return false;
    }
    
    Object.assign(session, data);
    session.lastActivity = Date.now();
    return true;
  }

  /**
   * Delete a session
   * @param {string} sessionId - Session identifier
   * @returns {boolean} Success status
   */
  deleteSession(sessionId) {
    const deleted = this.sessions.delete(sessionId);
    if (deleted) {
      console.log(`[SessionService] Deleted session: ${sessionId}`);
    }
    return deleted;
  }

  /**
   * Clean up expired sessions
   */
  cleanupExpiredSessions() {
    const now = Date.now();
    let cleanedCount = 0;
    
    for (const [sessionId, session] of this.sessions.entries()) {
      if (now - session.lastActivity > this.TTL) {
        this.sessions.delete(sessionId);
        cleanedCount++;
      }
    }
    
    if (cleanedCount > 0) {
      console.log(`[SessionService] Cleaned up ${cleanedCount} expired sessions`);
    }
  }

  /**
   * Get all active sessions count
   * @returns {number} Number of active sessions
   */
  getActiveSessionsCount() {
    return this.sessions.size;
  }

  /**
   * Get session statistics
   * @returns {Object} Session statistics
   */
  getStatistics() {
    const now = Date.now();
    let completedSessions = 0;
    let activeSessions = 0;
    
    for (const session of this.sessions.values()) {
      if (session.conversation.isComplete()) {
        completedSessions++;
      } else {
        activeSessions++;
      }
    }
    
    return {
      total: this.sessions.size,
      active: activeSessions,
      completed: completedSessions
    };
  }
}

// Export singleton instance
module.exports = new SessionService();

// Made with Bob
