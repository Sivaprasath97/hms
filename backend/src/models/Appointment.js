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

// Indexes matching the app's queries
appointmentSchema.index({ date: 1 });                // day view, dashboard "today", upcoming
appointmentSchema.index({ status: 1, date: 1 });     // status filter + upcoming (Scheduled/Checked-In)
appointmentSchema.index({ doctor: 1, date: 1 });     // double-booking check, per-doctor slots
appointmentSchema.index({ patient: 1, date: 1 });    // a patient's appointments, cascade delete

module.exports = mongoose.model('Appointment', appointmentSchema);
