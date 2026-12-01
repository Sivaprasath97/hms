const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    date: { type: Date, required: true }, // date + time of the appointment
    type: {
      type: String,
      enum: ['OPD Consultation', 'Follow-up', 'Emergency Triage', 'IPD Admission', 'Lab Review'],
      default: 'OPD Consultation',
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Checked-In', 'In Consult', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    notes: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

appointmentSchema.index({ date: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
