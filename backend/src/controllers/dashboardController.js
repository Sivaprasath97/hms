const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/dashboard/stats  (3 database round trips)
exports.stats = asyncHandler(async (req, res) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const monthStart = new Date(start.getFullYear(), start.getMonth(), 1);

  const [patientFacets, todayByStatus, upcoming] = await Promise.all([
    // all patient numbers in one pass
    Patient.aggregate([
      {
        $facet: {
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          byDepartment: [{ $group: { _id: '$department', count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }],
          newThisMonth: [{ $match: { createdAt: { $gte: monthStart } } }, { $count: 'n' }],
        },
      },
    ]),
    Appointment.aggregate([
      { $match: { date: { $gte: start, $lt: end } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Appointment.find({ date: { $gte: new Date() }, status: { $in: ['Scheduled', 'Checked-In'] } })
      .sort({ date: 1 })
      .limit(5)
      .populate('patient', 'mrn fullName age gender')
      .lean(),
  ]);

  const { byStatus, byDepartment, newThisMonth } = patientFacets[0];
  const patientsByStatus = Object.fromEntries(byStatus.map((s) => [s._id, s.count]));
  const appointmentsByStatus = Object.fromEntries(todayByStatus.map((s) => [s._id, s.count]));

  res.json({
    totalPatients: byStatus.reduce((n, s) => n + s.count, 0),
    admitted: patientsByStatus.Admitted || 0,
    critical: patientsByStatus.Critical || 0,
    newPatientsThisMonth: newThisMonth.length ? newThisMonth[0].n : 0,
    patientsByStatus,
    todayAppointments: todayByStatus.reduce((n, s) => n + s.count, 0),
    appointmentsByStatus,
    patientsByDepartment: byDepartment.map((d) => ({ department: d._id, count: d.count })),
    upcomingAppointments: upcoming,
  });
});
