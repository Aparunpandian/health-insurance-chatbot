/**
 * Recommendation Controller
 * Handles HTTP requests for product recommendations
 */

const sessionService = require('../services/sessionService');
const recommendationService = require('../services/recommendationService');
const chatService = require('../services/chatService');

class RecommendationController {
  /**
   * Generate recommendation for a customer
   * GET /api/recommendation/:sessionId
   */
  getRecommendation(req, res) {
    try {
      const { sessionId } = req.params;

      // Get session
      const session = sessionService.getSession(sessionId);
      if (!session) {
        return res.status(404).json({
          success: false,
          error: 'Session not found or expired'
        });
      }

      // Check if customer profile is complete
      if (!session.customer.isComplete()) {
        return res.status(400).json({
          success: false,
          error: 'Customer profile is incomplete. Please complete the conversation first.',
          completionPercentage: session.customer.getCompletionPercentage()
        });
      }

      // Generate recommendation
      const recommendation = recommendationService.generateRecommendation(session.customer);

      // Get customer summary
      const customerSummary = chatService.getCustomerSummary(session.customer);

      // Mark conversation as complete
      session.conversation.setState('complete');
      sessionService.updateSession(sessionId, session);

      res.status(200).json({
        success: true,
        sessionId: sessionId,
        recommendation: recommendation,
        customerProfile: session.customer.toJSON(),
        customerSummary: customerSummary
      });
    } catch (error) {
      console.error('[RecommendationController] Error generating recommendation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate recommendation'
      });
    }
  }

  /**
   * Get all available products
   * GET /api/recommendation/products
   */
  getAllProducts(req, res) {
    try {
      const products = recommendationService.getAllProducts();

      res.status(200).json({
        success: true,
        products: products
      });
    } catch (error) {
      console.error('[RecommendationController] Error getting products:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve products'
      });
    }
  }

  /**
   * Compare multiple products
   * POST /api/recommendation/compare
   * Body: { sessionId, productIds: [] }
   */
  compareProducts(req, res) {
    try {
      const { sessionId, productIds } = req.body;

      if (!sessionId || !productIds || !Array.isArray(productIds)) {
        return res.status(400).json({
          success: false,
          error: 'Session ID and product IDs array are required'
        });
      }

      // Get session
      const session = sessionService.getSession(sessionId);
      if (!session) {
        return res.status(404).json({
          success: false,
          error: 'Session not found'
        });
      }

      // Get all products
      const allProducts = recommendationService.getAllProducts();
      
      // Filter requested products
      const comparison = productIds.map(id => {
        const product = allProducts.find(p => p.id === id);
        if (!product) return null;

        // Calculate premium for this customer
        const Product = require('../models/Product');
        const productInstance = new Product(
          product.id,
          product.name,
          product.tier,
          product.basePrice,
          product.features,
          product.targetAudience,
          product.description
        );

        const premium = productInstance.calculatePremium(session.customer);

        return {
          ...product,
          estimatedPremium: `$${premium}/month`,
          annualPremium: `$${premium * 12}/year`
        };
      }).filter(p => p !== null);

      res.status(200).json({
        success: true,
        comparison: comparison
      });
    } catch (error) {
      console.error('[RecommendationController] Error comparing products:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to compare products'
      });
    }
  }

  /**
   * Get recommendation without session (direct input)
   * POST /api/recommendation/direct
   * Body: { customer: {...} }
   */
  getDirectRecommendation(req, res) {
    try {
      const { customer } = req.body;

      if (!customer) {
        return res.status(400).json({
          success: false,
          error: 'Customer data is required'
        });
      }

      // Validate required fields
      const requiredFields = ['age', 'location', 'income', 'relationshipStatus', 'healthNeeds', 'budget'];
      const missingFields = requiredFields.filter(field => !customer[field]);

      if (missingFields.length > 0) {
        return res.status(400).json({
          success: false,
          error: `Missing required fields: ${missingFields.join(', ')}`
        });
      }

      // Generate recommendation
      const recommendation = recommendationService.generateRecommendation(customer);

      res.status(200).json({
        success: true,
        recommendation: recommendation,
        customerProfile: customer
      });
    } catch (error) {
      console.error('[RecommendationController] Error generating direct recommendation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate recommendation'
      });
    }
  }
}

module.exports = new RecommendationController();

// Made with Bob
