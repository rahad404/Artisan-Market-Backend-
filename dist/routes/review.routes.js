"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const review_service_1 = require("../services/review.service");
const response_1 = require("../lib/response");
const router = (0, express_1.Router)();
router.get('/product/:productId', async (req, res) => {
    try {
        const reviews = await (0, review_service_1.getReviewsForProduct)(req.params.productId);
        res.json((0, response_1.successResponse)('Reviews retrieved', reviews));
    }
    catch (err) {
        res.status(500).json((0, response_1.errorResponse)(err.message));
    }
});
router.post('/', auth_middleware_1.authenticate, async (req, res) => {
    try {
        const { rating, comment, productId } = req.body;
        if (!rating || !productId) {
            return res.status(400).json((0, response_1.errorResponse)('Rating and productId required', 400));
        }
        const review = await (0, review_service_1.createReview)({
            rating: parseInt(rating),
            comment,
            productId,
            userId: req.user.id,
        });
        res.status(201).json((0, response_1.successResponse)('Review created', review));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
router.delete('/:id', auth_middleware_1.authenticate, async (req, res) => {
    try {
        const id = req.params.id;
        await (0, review_service_1.softDeleteReview)(id, req.user.id);
        res.json((0, response_1.successResponse)('Review soft-deleted', null));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
exports.default = router;
