const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true
    },
    color: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    }
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      enum: ["Electronics", "Clothing", "Appliances"]
    },
    variants: [variantSchema],
    reviews: [reviewSchema],
    avgRating: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// Indexes for performance
productSchema.index({ name: 1 });
productSchema.index({ category: 1 });

// Method to update average rating
productSchema.methods.calculateAvgRating = function () {
  if (this.reviews.length === 0) {
    this.avgRating = 0;
  } else {
    const total = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.avgRating = total / this.reviews.length;
  }
  return this.avgRating;
};

// Method to update stock by SKU
productSchema.methods.updateVariantStock = function (sku, newStock) {
  const variant = this.variants.find((v) => v.sku === sku);

  if (!variant) {
    throw new Error("Variant not found");
  }

  variant.stock = newStock;
};

module.exports = mongoose.model("Product", productSchema);