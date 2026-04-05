const express = require('express');
const router = express.Router();
const {getHome,
    getProductsPage,
    getProductList,
    getProductById
} = require('../controllers/product.controller');
const {productListLimiter} = require('../middleware/rateLimiter')
router.get("/", getHome);
router.get("/products", getProductsPage);
router.get("/product-list", productListLimiter,getProductList )

router.get("/product-details/:id",getProductById )
module.exports = router;