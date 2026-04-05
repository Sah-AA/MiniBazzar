const express = require("express");
const router  = express.Router();
const {
    getOrderPage,
    createOrder
} = require("../controllers/order.controller")
const {orderLimiter} = require('../middleware/rateLimiter')
router.get('/:id',getOrderPage)
router.post('/create',orderLimiter,createOrder)
module.exports = router;