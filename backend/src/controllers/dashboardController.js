const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/dashboard/stats
exports.stats = asyncHandler(async (req, res) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const today = { date: { $gte: start, $lt: end } };

  const monthStart = new Date(start.getFullYear(), start.getMonth(), 1);

  const [totalPatients, admitted, critical, newThisMonth, patientStatus, todayAppointments, byStatus, byDepartment, upcoming] = await Promise.all([
    Patient.countDocuments(),
    Patient.countDocuments({ status: 'Admitted' }),
    Patient.countDocuments({ status: 'Critical' }),
    Patient.countDocuments({ createdAt: { $gte: monthStart } }),
    Patient.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Appointment.countDocuments(today),
    Appointment.aggregate([{ $match: today }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Patient.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Appointment.find({ date: { $gte: new Date() }, status: { $in: ['Scheduled', 'Checked-In'] } })
      .sort({ date: 1 })
      .limit(5)
      .populate('patient', 'mrn fullName age gender'),
  ]);

  res.json({
    totalPatients,
    admitted,
    critical,
    newPatientsThisMonth: newThisMonth,
    patientsByStatus: Object.fromEntries(patientStatus.map((s) => [s._id, s.count])),
    todayAppointments,
    appointmentsByStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
    patientsByDepartment: byDepartment.map((d) => ({ department: d._id, count: d.count })),
    upcomingAppointments: upcoming,
  });
});
