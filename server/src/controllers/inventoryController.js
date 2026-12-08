import { InventoryItem } from '../models/InventoryItem.js';
import { Category } from '../models/Category.js';
import { StockTransaction } from '../models/StockTransaction.js';

// Helper to generate unique reference code
const generateReferenceNumber = (prefix = 'TXN') => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${timestamp}-${random}`;
};

// @desc    Get all inventory items with search, filters, pagination, and sorting
// @route   GET /api/inventory
export const getInventoryItems = async (req, res) => {
  try {
    const {
      search,
      category,
      department,
      condition,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 10
    } = req.query;

    const query = {};

    // Text search on name, itemCode, location, or description
    if (search && search.trim()) {
      const s = search.trim();
      query.$or = [
        { name: { $regex: s, $options: 'i' } },
        { itemCode: { $regex: s, $options: 'i' } },
        { location: { $regex: s, $options: 'i' } },
        { department: { $regex: s, $options: 'i' } }
      ];
    }

    // Category filter
    if (category && category !== 'all') {
      query.category = category;
    }

    // Department filter
    if (department && department !== 'all') {
      query.department = department;
    }

    // Condition filter
    if (condition && condition !== 'all') {
      query.condition = condition;
    }

    // Status filter
    if (status && status !== 'all') {
      if (status === 'out_of_stock' || status === 'Out of Stock') {
        query.quantity = 0;
      } else if (status === 'low_stock' || status === 'Low Stock') {
        query.$expr = {
          $and: [
            { $gt: ['$quantity', 0] },
            { $lte: ['$quantity', '$minThreshold'] }
          ]
        };
      } else if (status === 'in_stock' || status === 'In Stock') {
        query.$expr = {
          $gt: ['$quantity', '$minThreshold']
        };
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (pageNum - 1) * limitNum;

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const [items, totalItems] = await Promise.all([
      InventoryItem.find(query)
        .populate('category', 'name')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      InventoryItem.countDocuments(query)
    ]);

    // Enhance with virtual status
    const enhancedItems = items.map(item => {
      let stockStatus = 'In Stock';
      if (item.quantity === 0) {
        stockStatus = 'Out of Stock';
      } else if (item.quantity <= item.minThreshold) {
        stockStatus = 'Low Stock';
      }
      return {
        ...item,
        status: stockStatus
      };
    });

    res.json({
      success: true,
      data: enhancedItems,
      pagination: {
        total: totalItems,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(totalItems / limitNum) || 1
      }
    });
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch inventory items',
      error: error.message
    });
  }
};

// @desc    Get single inventory item by ID
// @route   GET /api/inventory/:id
export const getInventoryItemById = async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id).populate('category', 'name description');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    // Fetch recent transaction history for this item
    const transactions = await StockTransaction.find({ item: item._id })
      .sort({ timestamp: -1 })
      .limit(20)
      .lean();

    res.json({
      success: true,
      data: {
        ...item.toObject(),
        status: item.status,
        transactions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching item details',
      error: error.message
    });
  }
};

// @desc    Create new inventory item
// @route   POST /api/inventory
export const createInventoryItem = async (req, res) => {
  try {
    const {
      name,
      itemCode,
      category,
      department,
      description,
      quantity = 0,
      minThreshold = 5,
      unit = 'Pieces',
      location,
      condition = 'Good'
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Item name is required' });
    }

    if (!category) {
      return res.status(400).json({ success: false, message: 'Category reference is required' });
    }

    if (!department || !department.trim()) {
      return res.status(400).json({ success: false, message: 'Department is required' });
    }

    if (!location || !location.trim()) {
      return res.status(400).json({ success: false, message: 'Storage location is required' });
    }

    // Validate category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(400).json({ success: false, message: 'Selected category does not exist' });
    }

    // Determine or generate unique item code
    let code = itemCode?.trim()?.toUpperCase();
    if (!code) {
      const deptCode = department.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'ITM';
      const randomId = Math.floor(1000 + Math.random() * 9000);
      code = `${deptCode}-${randomId}`;
    }

    // Check item code uniqueness
    const existingCode = await InventoryItem.findOne({ itemCode: code });
    if (existingCode) {
      return res.status(400).json({
        success: false,
        message: `An item with item code "${code}" already exists. Please provide a unique item code.`
      });
    }

    const initialQty = Math.max(0, parseInt(quantity, 10) || 0);
    const threshold = Math.max(0, parseInt(minThreshold, 10) || 0);

    const newItem = await InventoryItem.create({
      name: name.trim(),
      itemCode: code,
      category,
      department: department.trim(),
      description: description?.trim() || '',
      quantity: initialQty,
      minThreshold: threshold,
      unit: unit.trim() || 'Pieces',
      location: location.trim(),
      condition: condition || 'Good'
    });

    // If initial quantity > 0, log an initial stock transaction
    if (initialQty > 0) {
      await StockTransaction.create({
        item: newItem._id,
        type: 'IN',
        quantity: initialQty,
        previousQuantity: 0,
        newQuantity: initialQty,
        reason: 'Initial inventory stock intake',
        referenceNumber: generateReferenceNumber('INIT'),
        performedBy: 'System / Admin',
        department: newItem.department,
        notes: `Initial stock record created upon registering ${newItem.name}`
      });
    }

    const populated = await InventoryItem.findById(newItem._id).populate('category', 'name');

    res.status(201).json({
      success: true,
      message: 'Inventory item created successfully',
      data: {
        ...populated.toObject(),
        status: populated.status
      }
    });
  } catch (error) {
    console.error('Error creating inventory item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create inventory item',
      error: error.message
    });
  }
};

// @desc    Update inventory item details
// @route   PUT /api/inventory/:id
export const updateInventoryItem = async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    // CRITICAL BUSINESS RULE ENFORCEMENT:
    // Normal inventory editing must not allow arbitrary stock quantity modification!
    // All subsequent quantity changes must go through stock movement operations.
    if (
      req.body.quantity !== undefined &&
      parseInt(req.body.quantity, 10) !== item.quantity
    ) {
      return res.status(400).json({
        success: false,
        message: 'Direct quantity modification is restricted by inventory policy. To update stock levels, please use Stock In or Stock Out operations to maintain a complete audit trail.'
      });
    }

    const {
      name,
      itemCode,
      category,
      department,
      description,
      minThreshold,
      unit,
      location,
      condition
    } = req.body;

    if (itemCode && itemCode.trim().toUpperCase() !== item.itemCode) {
      const codeDuplicate = await InventoryItem.findOne({
        _id: { $ne: item._id },
        itemCode: itemCode.trim().toUpperCase()
      });
      if (codeDuplicate) {
        return res.status(400).json({
          success: false,
          message: `Item code "${itemCode}" is already taken by another item.`
        });
      }
      item.itemCode = itemCode.trim().toUpperCase();
    }

    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(400).json({ success: false, message: 'Selected category does not exist' });
      }
      item.category = category;
    }

    if (name) item.name = name.trim();
    if (department) item.department = department.trim();
    if (description !== undefined) item.description = description.trim();
    if (minThreshold !== undefined) item.minThreshold = Math.max(0, parseInt(minThreshold, 10) || 0);
    if (unit) item.unit = unit.trim();
    if (location) item.location = location.trim();
    if (condition) item.condition = condition;

    await item.save();

    const updated = await InventoryItem.findById(item._id).populate('category', 'name');

    res.json({
      success: true,
      message: 'Inventory item updated successfully',
      data: {
        ...updated.toObject(),
        status: updated.status
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update inventory item',
      error: error.message
    });
  }
};

// @desc    Delete inventory item
// @route   DELETE /api/inventory/:id
export const deleteInventoryItem = async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    // Remove associated transactions
    await StockTransaction.deleteMany({ item: item._id });
    await InventoryItem.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: `Item "${item.name}" and its transaction records were removed successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete inventory item',
      error: error.message
    });
  }
};

