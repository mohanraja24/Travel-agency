import { Request, Response } from 'express';
import { Inquiry } from '../models/Inquiry';
import { User } from '../models/User';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { logActivity } from '../services/audit.service';
import { sendEmail } from '../services/email.service';
import { AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { escapeRegex } from '../utils/slugify';

export const submitContactInquiry = asyncHandler(async (req: Request, res: Response) => {
  const inquiry = await Inquiry.create({
    type: 'contact',
    ...req.body,
    status: 'new',
  });

  const settings = await WebsiteSettings.findOne();
  await sendEmail({
    to: req.body.email,
    subject: `${settings?.companyName || 'Aurelia Voyages'} — We received your message`,
    html: `<p>Dear ${req.body.name},</p><p>Thank you for contacting ${
      settings?.companyName || 'Aurelia Voyages'
    }. A dedicated travel specialist will respond within 1 business day.</p>`,
  });

  sendSuccess(res, 201, 'Your inquiry has been sent. Our team will respond shortly.', inquiry);
});

export const submitCustomTrip = asyncHandler(async (req: Request, res: Response) => {
  const start = new Date(req.body.travelStartDate);
  const end = new Date(req.body.travelEndDate);
  if (end < start) {
    throw new ApiError(400, 'Return date must be after the departure date.');
  }

  const inquiry = await Inquiry.create({
    type: 'custom_trip',
    ...req.body,
    travelStartDate: start,
    travelEndDate: end,
    status: 'new',
  });

  const settings = await WebsiteSettings.findOne();
  await sendEmail({
    to: req.body.email,
    subject: `${settings?.companyName || 'Aurelia Voyages'} — Custom Trip Request Received`,
    html: `<p>Dear ${req.body.name},</p><p>We have received your custom itinerary request for <strong>${req.body.preferredDestination}</strong>. Our travel designers are crafting a tailored proposal for you.</p>`,
  });

  sendSuccess(
    res,
    201,
    'Custom trip request submitted! A travel designer will prepare your bespoke itinerary.',
    inquiry
  );
});

export const subscribeNewsletter = asyncHandler(async (req: Request, res: Response) => {
  const { email, name } = req.body;
  const existing = await Inquiry.findOne({ type: 'newsletter', email });
  if (existing) {
    return sendSuccess(res, 200, 'You are already subscribed to our travel dispatches.');
  }

  const sub = await Inquiry.create({
    type: 'newsletter',
    email,
    name: name || 'Subscriber',
    status: 'resolved',
  });

  sendSuccess(res, 201, 'Thank you for subscribing to our exclusive travel offers.', sub);
});

export const getInquiries = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));
  const type = typeof req.query.type === 'string' ? req.query.type : '';
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const filter: Record<string, unknown> = {};
  if (type) filter.type = type;
  if (status) filter.status = status;
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
      { subject: regex },
      { preferredDestination: regex },
    ];
  }

  const [inquiries, total] = await Promise.all([
    Inquiry.find(filter)
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Inquiry.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Inquiries retrieved.', inquiries, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  });
});

export const updateInquiry = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status, assignedTo, note } = req.body;
  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) {
    throw new ApiError(404, 'Inquiry not found.');
  }

  if (status) inquiry.status = status;
  if (assignedTo !== undefined) {
    if (assignedTo === '') {
      inquiry.assignedTo = undefined;
    } else {
      const managerExists = await User.exists({ _id: assignedTo });
      if (!managerExists) throw new ApiError(404, 'Assigned travel manager not found.');
      inquiry.assignedTo = assignedTo;
    }
  }
  if (note && typeof note === 'string' && note.trim()) {
    inquiry.internalNotes.push({
      author: req.user!.id as never,
      authorName: req.user!.name,
      note: note.trim(),
      createdAt: new Date(),
    });
  }

  await inquiry.save();

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'UPDATE_INQUIRY',
    entityType: 'Inquiry',
    entityId: String(inquiry._id),
    details: `Updated inquiry (${inquiry.type}) status=${inquiry.status}`,
    ipAddress: req.ip,
  });

  const populated = await inquiry.populate('assignedTo', 'name email role');
  sendSuccess(res, 200, 'Inquiry updated successfully.', populated);
});

export const deleteInquiry = asyncHandler(async (req: AuthRequest, res: Response) => {
  const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
  if (!inquiry) {
    throw new ApiError(404, 'Inquiry not found.');
  }
  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'DELETE_INQUIRY',
    entityType: 'Inquiry',
    entityId: String(inquiry._id),
    ipAddress: req.ip,
  });
  sendSuccess(res, 200, 'Inquiry deleted successfully.');
});
