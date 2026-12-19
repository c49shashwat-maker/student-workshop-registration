import express from 'express';
import mongoose from 'mongoose';
import { Workshop } from '../models/Workshop.js';
import { Registration } from '../models/Registration.js';
import {
  createWorkshopSchema,
  registerStudentSchema,
} from '../validators/workshopValidators.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid workshop ID format', 400);
  }
}

function formatZodErrors(zodError) {
  return zodError.errors.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

/**
 * GET /api/workshops
 * List all workshops with their registered students list and count.
 */
router.get('/', async (req, res, next) => {
  try {
    const workshops = await Workshop.find().sort({ date: 1, createdAt: -1 }).lean();
    const registrations = await Registration.find()
      .sort({ registeredAt: -1 })
      .lean();

    const regsByWorkshop = new Map();
    for (const reg of registrations) {
      const key = String(reg.workshopId);
      if (!regsByWorkshop.has(key)) {
        regsByWorkshop.set(key, []);
      }
      regsByWorkshop.get(key).push(reg);
    }

    const data = workshops.map((workshop) => {
      const list = regsByWorkshop.get(String(workshop._id)) || [];
      return {
        ...workshop,
        registeredCount: list.length,
        registrations: list,
      };
    });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/workshops
 * Create a new workshop.
 */
router.post('/', async (req, res, next) => {
  try {
    const parsed = createWorkshopSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = formatZodErrors(parsed.error);
      throw new AppError(errors[0]?.message || 'Validation failed', 400, errors);
    }

    const { workshopName, trainerName, date, availableSeats } = parsed.data;

    const workshop = await Workshop.create({
      workshopName,
      trainerName,
      date: new Date(date),
      totalSeats: availableSeats,
      availableSeats,
    });

    res.status(201).json({
      success: true,
      message: 'Workshop created successfully',
      data: {
        ...workshop.toObject(),
        registeredCount: 0,
        registrations: [],
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/workshops/:id
 * Delete a workshop and cascade-delete its registrations.
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const workshop = await Workshop.findByIdAndDelete(id);
    if (!workshop) {
      throw new AppError('Workshop not found', 404);
    }

    const deleteResult = await Registration.deleteMany({ workshopId: id });

    res.status(200).json({
      success: true,
      message: 'Workshop deleted successfully',
      data: {
        deletedWorkshopId: id,
        deletedRegistrationsCount: deleteResult.deletedCount,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/workshops/:id/registrations
 * Retrieve registered students for a specific workshop.
 */
router.get('/:id/registrations', async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const workshop = await Workshop.findById(id).lean();
    if (!workshop) {
      throw new AppError('Workshop not found', 404);
    }

    const registrations = await Registration.find({ workshopId: id })
      .sort({ registeredAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: {
        workshop,
        registrations,
        registeredCount: registrations.length,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/workshops/:id/register
 * Atomically decrement availableSeats and register a student.
 * Compensates seat decrement if registration creation fails (e.g., duplicate roll number).
 */
router.post('/:id/register', async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const parsed = registerStudentSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = formatZodErrors(parsed.error);
      throw new AppError(errors[0]?.message || 'Validation failed', 400, errors);
    }

    const { studentName, rollNumber } = parsed.data;

    // Fast-path check for workshop existence and duplicate roll number before atomic decrement
    const existingWorkshop = await Workshop.findById(id).lean();
    if (!existingWorkshop) {
      throw new AppError('Workshop not found', 404);
    }

    const duplicate = await Registration.exists({ workshopId: id, rollNumber });
    if (duplicate) {
      throw new AppError(
        `Roll number ${rollNumber} is already registered for this workshop`,
        409
      );
    }

    // Atomic conditional update: prevents concurrent overbooking
    const updatedWorkshop = await Workshop.findOneAndUpdate(
      { _id: id, availableSeats: { $gt: 0 } },
      { $inc: { availableSeats: -1 } },
      { new: true }
    );

    if (!updatedWorkshop) {
      const stillExists = await Workshop.exists({ _id: id });
      if (!stillExists) {
        throw new AppError('Workshop not found', 404);
      }
      throw new AppError('No seats available — this workshop is sold out', 409);
    }

    try {
      const registration = await Registration.create({
        workshopId: id,
        studentName,
        rollNumber,
      });

      res.status(201).json({
        success: true,
        message: 'Student registered successfully',
        data: {
          registration,
          availableSeats: updatedWorkshop.availableSeats,
          totalSeats: updatedWorkshop.totalSeats,
        },
      });
    } catch (createErr) {
      // Roll back the atomic seat decrement if registration failed
      await Workshop.findByIdAndUpdate(id, { $inc: { availableSeats: 1 } });

      if (createErr.code === 11000) {
        throw new AppError(
          `Roll number ${rollNumber} is already registered for this workshop`,
          409
        );
      }
      throw createErr;
    }
  } catch (err) {
    next(err);
  }
});

export default router;
