import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0.01 },
    paidBy: { type: String, required: true, trim: true },
    splitAmong: [{ type: String, required: true, trim: true }],
  },
  { timestamps: true }
);

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    members: {
      type: [{ type: String, trim: true }],
      validate: [(v) => v.length >= 2, 'A group needs at least 2 members'],
    },
    expenses: [expenseSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Group', groupSchema);
