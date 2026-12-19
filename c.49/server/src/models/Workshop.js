import mongoose from 'mongoose';

const workshopSchema = new mongoose.Schema(
  {
    workshopName: {
      type: String,
      required: [true, 'Workshop name is required'],
      trim: true,
      maxlength: [120, 'Workshop name cannot exceed 120 characters'],
    },
    trainerName: {
      type: String,
      required: [true, 'Trainer name is required'],
      trim: true,
      maxlength: [100, 'Trainer name cannot exceed 100 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Workshop date is required'],
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats is required'],
      min: [1, 'Total seats must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'Total seats must be a whole number',
      },
    },
    availableSeats: {
      type: Number,
      required: [true, 'Available seats is required'],
      min: [0, 'Available seats cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Available seats must be a whole number',
      },
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

export const Workshop = mongoose.model('Workshop', workshopSchema);
