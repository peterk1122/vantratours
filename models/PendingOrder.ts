import mongoose from 'mongoose';

// Holds the cart + buyer details while the customer is paying on Nomod.
// The real Booking records are only created after Nomod confirms the payment.
const PendingOrderSchema = new mongoose.Schema(
  {
    items: { type: mongoose.Schema.Types.Mixed, required: true },
    buyerInfo: { type: mongoose.Schema.Types.Mixed, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'AED' },
    nomodId: String,
    status: {
      type: String,
      enum: ['created', 'processing', 'completed', 'failed_save'],
      default: 'created',
    },
  },
  { timestamps: true }
);

export default mongoose.models.PendingOrder ||
  mongoose.model('PendingOrder', PendingOrderSchema);
