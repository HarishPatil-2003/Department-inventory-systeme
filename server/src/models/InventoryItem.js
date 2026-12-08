import mongoose from 'mongoose';

const inventoryItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      maxlength: [150, 'Item name cannot exceed 150 characters']
    },
    itemCode: {
      type: String,
      required: [true, 'Item code is required'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [50, 'Item code cannot exceed 50 characters']
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category reference is required']
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      default: 0
    },
    minThreshold: {
      type: Number,
      required: [true, 'Minimum stock threshold is required'],
      min: [0, 'Minimum threshold cannot be negative'],
      default: 5
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      trim: true,
      default: 'Pieces'
    },
    location: {
      type: String,
      required: [true, 'Storage location is required'],
      trim: true,
      maxlength: [120, 'Storage location cannot exceed 120 characters']
    },
    condition: {
      type: String,
      enum: {
        values: ['New', 'Good', 'Damaged'],
        message: '{VALUE} is not a valid condition. Must be New, Good, or Damaged'
      },
      default: 'Good'
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for Stock Status
inventoryItemSchema.virtual('status').get(function () {
  if (this.quantity === 0) return 'Out of Stock';
  if (this.quantity <= this.minThreshold) return 'Low Stock';
  return 'In Stock';
});

// Virtual for Transactions
inventoryItemSchema.virtual('transactions', {
  ref: 'StockTransaction',
  localField: '_id',
  foreignField: 'item'
});

inventoryItemSchema.index({ name: 'text', description: 'text' });
inventoryItemSchema.index({ category: 1, department: 1, condition: 1 });

export const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);
export default InventoryItem;
