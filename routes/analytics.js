const router = require('express').Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const analyticsController = require('../controllers/analyticsController');

/**
 * @openapi
 * /api/analytics/manager:
 *   get:
 *     summary: Manager dashboard analytics
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/manager', auth, roles('Manager', 'Admin'), analyticsController.managerStats);

/**
 * @openapi
 * /api/analytics/sales-summary:
 *   get:
 *     summary: Sales summary
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, example: 2026-01-01 }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, example: 2026-01-31 }
 */
router.get('/sales-summary', auth, roles('Manager', 'Admin'), analyticsController.salesSummary);

/**
 * @openapi
 * /api/analytics/top-items:
 *   get:
 *     summary: Top selling items
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, example: 2026-01-01 }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, example: 2026-01-31 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, example: 5 }
 */
router.get('/top-items', auth, roles('Manager', 'Admin'), analyticsController.topSellingItems);

/**
 * @openapi
 * /api/analytics/peak-hours:
 *   get:
 *     summary: Peak hours
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, example: 2026-01-01 }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, example: 2026-01-31 }
 */
router.get('/peak-hours', auth, roles('Manager', 'Admin'), analyticsController.peakHours);

/**
 * @openapi
 * /api/analytics/cancelled-orders:
 *   get:
 *     summary: Cancelled orders
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, example: 2026-01-01 }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, example: 2026-01-31 }
 */
router.get('/cancelled-orders', auth, roles('Manager', 'Admin'), analyticsController.cancelledOrders);

/**
 * @openapi
 * /api/analytics/low-stock:
 *   get:
 *     summary: Inventory low stock alerts
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 */
router.get('/low-stock', auth, roles('Manager', 'Admin'), analyticsController.lowStockAlerts);

module.exports = router;
