const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");

router.post("/", productController.createProduct);
router.get("/", productController.getAllProducts);
router.post("/:id/reviews", productController.addReview);
router.patch("/:id/stock", productController.updateStock);
router.get("/aggregation/low-stock", productController.getLowStockProducts);
router.get("/aggregation/category-ratings", productController.getCategoryRatings);

module.exports = router;