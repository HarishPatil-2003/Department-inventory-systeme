import mongoose from 'mongoose';

const stockTransactionSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InventoryItem',
      required: [true, 'Inventory item reference is required']
    },
    type: {
      type: String,
      enum: {
        values: ['IN', 'OUT'],
        message: 'Transaction type must be IN or OUT'
      },
      required: [true, 'Transaction type is required']
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1']
    },
    previousQuantity: {
      type: Number,
      required: [true, 'Previous quantity is required'],
      min: [0, 'Previous quantity cannot be negative']
    },
    newQuantity: {
      type: Number,
      required: [true, 'New quantity is required'],
      min: [0, 'New quantity cannot be negative']
    },
    reason: {
      type: String,
      required: [true, 'Transaction reason is required'],
      trim: true,
      maxlength: [300, 'Reason cannot exceed 300 characters']
    },
    referenceNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    performedBy: {
      type: String,
      default: 'Department Admin',
      trim: true
    },
    department: {
      type: String,
      trim: true
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters']
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

stockTransactionSchema.index({ item: 1, timestamp: -1 });
stockTransactionSchema.index({ type: 1, timestamp: -1 });

export const StockTransaction = mongoose.model('StockTransaction', stockTransactionSchema);
export default StockTransaction;
