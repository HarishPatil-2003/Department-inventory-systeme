import { Category } from '../models/Category.js';
import { InventoryItem } from '../models/InventoryItem.js';

// @desc    Get all categories with item count
// @route   GET /api/categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();

    // Calculate item counts and total stock per category
    const itemCounts = await InventoryItem.aggregate([
      {
        $group: {
          _id: '$category',
          totalItems: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      }
    ]);

    const countMap = {};
    itemCounts.forEach(c => {
      countMap[c._id.toString()] = {
        totalItems: c.totalItems,
        totalQuantity: c.totalQuantity
      };
    });

    const enriched = categories.map(cat => ({
      ...cat,
      itemCount: countMap[cat._id.toString()]?.totalItems || 0,
      totalQuantity: countMap[cat._id.toString()]?.totalQuantity || 0
    }));

    res.json({
      success: true,
      count: enriched.length,
      data: enriched
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
};

// @desc    Get single category by ID
// @route   GET /api/categories/:id
export const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const items = await InventoryItem.find({ category: category._id }).select('name itemCode quantity unit status');

    res.json({
      success: true,
      data: {
        ...category.toObject(),
        items,
        itemCount: items.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving category',
      error: error.message
    });
  }
};

// @desc    Create new category
// @route   POST /api/categories
export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    const existing = await Category.findOne({
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A category with this name already exists'
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description: description?.trim() || ''
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: {
        ...category.toObject(),
        itemCount: 0,
        totalQuantity: 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create category',
      error: error.message
    });
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
export const updateCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    if (name && name.trim()) {
      const duplicate = await Category.findOne({
        _id: { $ne: req.params.id },
        name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
      });

      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: 'Another category with this name already exists'
        });
      }
      category.name = name.trim();
    }

    if (description !== undefined) {
      category.description = description.trim();
    }

    await category.save();

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update category',
      error: error.message
    });
  }
};

// @desc    Delete category (Enforces association constraint)
// @route   DELETE /api/categories/:id
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Business Rule: Check for associated inventory items
    const associatedCount = await InventoryItem.countDocuments({ category: category._id });

    if (associatedCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category "${category.name}". It is currently assigned to ${associatedCount} inventory item(s). Please reassign or remove those items first.`,
        associatedItemsCount: associatedCount
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: `Category "${category.name}" deleted successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete category',
      error: error.message
    });
  }
};

