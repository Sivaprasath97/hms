const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const asyncHandler = require('../utils/asyncHandler');

const EDITABLE = ['patient', 'doctor', 'department', 'date', 'type', 'status', 'notes'];
const pick = (body) => Object.fromEntries(EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const POPULATE = { path: 'patient', select: 'mrn fullName age gender phone' };

function dayRange(dateStr) {
  const start = new Date(dateStr);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { $gte: start, $lt: end };
}

// GET /api/appointments?date=2026-12-01&status=&doctor=&patient=
exports.list = asyncHandler(async (req, res) => {
  const { date, status, doctor, patient } = req.query;
  const filter = {};
  if (date) filter.date = dayRange(date);
  if (status) filter.status = status;
  if (doctor) filter.doctor = doctor;
  if (patient) filter.patient = patient;

  const items = await Appointment.find(filter).sort({ date: 1 }).populate(POPULATE).lean();
  res.json({ items, total: items.length });
});

// GET /api/appointments/:id
exports.get = asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id).populate(POPULATE);
  if (!appt) return res.status(404).json({ message: 'Appointment not found' });
  res.json(appt);
});

// POST /api/appointments
exports.create = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  if (!data.patient || !(await Patient.exists({ _id: data.patient }))) {
    return res.status(400).json({ message: 'A valid patient is required' });
  }
  if (data.doctor && data.date) {
    const clash = await Appointment.exists({ doctor: data.doctor, date: new Date(data.date), status: { $ne: 'Cancelled' } });
    if (clash) return res.status(409).json({ message: `${data.doctor} is already booked at that time` });
  }
  const appt = await Appointment.create({ ...data, createdBy: req.user._id });
  res.status(201).json(await appt.populate(POPULATE));
});

// PUT /api/appointments/:id
exports.update = asyncHandler(async (req, res) => {
  const appt = await Appointment.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true })
    .populate(POPULATE);
  if (!appt) return res.status(404).json({ message: 'Appointment not found' });
  res.json(appt);
});

// PATCH /api/appointments/:id/status  { status: "Checked-In" }
exports.updateStatus = asyncHandler(async (req, res) => {
  const appt = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  ).populate(POPULATE);
  if (!appt) return res.status(404).json({ message: 'Appointment not found' });
  res.json(appt);
});

// DELETE /api/appointments/:id
exports.remove = asyncHandler(async (req, res) => {
  const appt = await Appointment.findByIdAndDelete(req.params.id);
  if (!appt) return res.status(404).json({ message: 'Appointment not found' });
  res.json({ message: 'Appointment deleted' });
});
