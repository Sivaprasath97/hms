const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const EDITABLE = ['fullName', 'age', 'gender', 'bloodGroup', 'phone', 'department', 'physician', 'status', 'insurance', 'notes'];
const pick = (body) => Object.fromEntries(EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

// GET /api/patients?search=&department=&status=&page=1&limit=20
exports.list = asyncHandler(async (req, res) => {
  const { search, department, status } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

  const filter = {};
  if (department) filter.department = department;
  if (status) filter.status = status;
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ fullName: rx }, { mrn: rx }, { phone: rx }];
  }

  const [items, total] = await Promise.all([
    Patient.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Patient.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
});

// GET /api/patients/:id
exports.get = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  res.json(patient);
});

// POST /api/patients
exports.create = asyncHandler(async (req, res) => {
  const patient = await Patient.create({ ...pick(req.body), createdBy: req.user._id });
  res.status(201).json(patient);
});

// PUT /api/patients/:id
exports.update = asyncHandler(async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  res.json(patient);
});

// DELETE /api/patients/:id  (also removes the patient's appointments)
exports.remove = asyncHandler(async (req, res) => {
  const patient = await Patient.findByIdAndDelete(req.params.id);
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  await Appointment.deleteMany({ patient: patient._id });
  res.json({ message: 'Patient deleted' });
});
