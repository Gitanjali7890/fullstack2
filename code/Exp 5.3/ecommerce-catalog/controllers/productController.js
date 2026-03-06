const Product = require("../models/Product");

// Create product
exports.createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    product.calculateAvgRating();
    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all products
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add review
exports.addReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, rating, comment } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.reviews.push({ userId, rating, comment });
    product.calculateAvgRating();

    await product.save();
    res.status(200).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update stock for a variant
exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { sku, stock } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.updateVariantStock(sku, stock);
    await product.save();

    res.status(200).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Aggregation: low stock products
exports.getLowStockProducts = async (req, res) => {
  try {
    const lowStockProducts = await Product.aggregate([
      { $unwind: "$variants" },
      { $match: { "variants.stock": { $lt: 10 } } },
      {
        $project: {
          name: 1,
          category: 1,
          variant: "$variants"
        }
      }
    ]);

    res.status(200).json(lowStockProducts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Aggregation: average rating by category
exports.getCategoryRatings = async (req, res) => {
  try {
    const categoryRatings = await Product.aggregate([
      {
        $group: {
          _id: "$category",
          avgCategoryRating: { $avg: "$avgRating" }
        }
      }
    ]);

    res.status(200).json(categoryRatings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};