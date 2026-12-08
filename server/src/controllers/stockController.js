import { InventoryItem } from '../models/InventoryItem.js';
import { StockTransaction } from '../models/StockTransaction.js';

const generateReferenceNumber = (prefix = 'TXN') => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${timestamp}-${random}`;
};

// @desc    Stock In (Increase inventory quantity and log transaction)
// @route   POST /api/stock/in
export const stockIn = async (req, res) => {
  try {
    const { itemId, quantity, reason, performedBy = 'Department Admin', notes } = req.body;

    if (!itemId) {
      return res.status(400).json({ success: false, message: 'Item ID is required' });
    }

    const parsedQty = parseInt(quantity, 10);
    if (isNaN(parsedQty) || parsedQty <= 0) {
      return res.status(400).json({ success: false, message: 'Incoming quantity must be a positive integer greater than zero' });
    }

    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Reason for Stock In is mandatory' });
    }

    const item = await InventoryItem.findById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found' });
    }

    const previousQuantity = item.quantity;
    const newQuantity = previousQuantity + parsedQty;

    // Atomic update of item stock
    const updatedItem = await InventoryItem.findByIdAndUpdate(
      itemId,
      { $inc: { quantity: parsedQty } },
      { new: true, runValidators: true }
    ).populate('category', 'name');

    // Create Transaction Record
    const refNum = generateReferenceNumber('STK-IN');
    const transaction = await StockTransaction.create({
      item: item._id,
      type: 'IN',
      quantity: parsedQty,
      previousQuantity,
      newQuantity,
      reason: reason.trim(),
      referenceNumber: refNum,
      performedBy: performedBy.trim(),
      department: item.department,
      notes: notes?.trim() || ''
    });

    res.status(200).json({
      success: true,
      message: `Successfully added ${parsedQty} ${item.unit} to "${item.name}". Stock updated from ${previousQuantity} to ${newQuantity}.`,
      data: {
        item: {
          ...updatedItem.toObject(),
          status: updatedItem.status
        },
        transaction
      }
    });
  } catch (error) {
    console.error('Error during stock in:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process Stock In operation',
      error: error.message
    });
  }
};

// @desc    Stock Out (Decrease inventory quantity and log transaction)
// @route   POST /api/stock/out
export const stockOut = async (req, res) => {
  try {
    const { itemId, quantity, reason, performedBy = 'Department Admin', notes } = req.body;

    if (!itemId) {
      return res.status(400).json({ success: false, message: 'Item ID is required' });
    }

    const parsedQty = parseInt(quantity, 10);
    if (isNaN(parsedQty) || parsedQty <= 0) {
      return res.status(400).json({ success: false, message: 'Outgoing quantity must be a positive integer greater than zero' });
    }

    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Reason for Stock Out is mandatory' });
    }

    const item = await InventoryItem.findById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found' });
    }

    const previousQuantity = item.quantity;

    // Strict validation: Stock cannot become negative
    if (parsedQty > previousQuantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock! Cannot issue ${parsedQty} ${item.unit}. Currently available stock is only ${previousQuantity} ${item.unit}.`,
        availableStock: previousQuantity,
        requestedQuantity: parsedQty
      });
    }

    const newQuantity = previousQuantity - parsedQty;

    // Atomic update with condition to ensure no race condition can drop below 0
    const updatedItem = await InventoryItem.findOneAndUpdate(
      { _id: itemId, quantity: { $gte: parsedQty } },
      { $inc: { quantity: -parsedQty } },
      { new: true, runValidators: true }
    ).populate('category', 'name');

    if (!updatedItem) {
      return res.status(400).json({
        success: false,
        message: 'Could not complete stock-out. Stock levels may have changed concurrently.'
      });
    }

    // Create Transaction Record
    const refNum = generateReferenceNumber('STK-OUT');
    const transaction = await StockTransaction.create({
      item: item._id,
      type: 'OUT',
      quantity: parsedQty,
      previousQuantity,
      newQuantity,
      reason: reason.trim(),
      referenceNumber: refNum,
      performedBy: performedBy.trim(),
      department: item.department,
      notes: notes?.trim() || ''
    });

    res.status(200).json({
      success: true,
      message: `Successfully issued ${parsedQty} ${item.unit} from "${item.name}". Stock updated from ${previousQuantity} to ${newQuantity}.`,
      data: {
        item: {
          ...updatedItem.toObject(),
          status: updatedItem.status
        },
        transaction
      }
    });
  } catch (error) {
    console.error('Error during stock out:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process Stock Out operation',
      error: error.message
    });
  }
};

// @desc    Get all stock transactions with filters and pagination
// @route   GET /api/stock/transactions
export const getTransactions = async (req, res) => {
  try {
    const {
      type,
      itemId,
      search,
      department,
      page = 1,
      limit = 15,
      sortBy = 'timestamp',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    if (type && type !== 'all') {
      query.type = type.toUpperCase();
    }

    if (itemId) {
      query.item = itemId;
    }

    if (department && department !== 'all') {
      query.department = department;
    }

    if (search && search.trim()) {
      const s = search.trim();
      query.$or = [
        { referenceNumber: { $regex: s, $options: 'i' } },
        { reason: { $regex: s, $options: 'i' } },
        { performedBy: { $regex: s, $options: 'i' } }
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 15);
    const skip = (pageNum - 1) * limitNum;

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const [transactions, total] = await Promise.all([
      StockTransaction.find(query)
        .populate('item', 'name itemCode unit category department location')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      StockTransaction.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: transactions,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      }
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction logs',
      error: error.message
    });
  }
};

