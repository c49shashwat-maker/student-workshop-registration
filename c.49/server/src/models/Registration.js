import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    workshopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workshop',
      required: [true, 'Workshop ID is required'],
      index: true,
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      maxlength: [100, 'Student name cannot exceed 100 characters'],
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      trim: true,
      uppercase: true,
      maxlength: [40, 'Roll number cannot exceed 40 characters'],
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

// Prevent duplicate roll-number registrations in the same workshop
registrationSchema.index({ workshopId: 1, rollNumber: 1 }, { unique: true });

export const Registration = mongoose.model('Registration', registrationSchema);
