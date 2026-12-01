const mongoose = require('mongoose');
const Counter = require('./Counter');

const patientSchema = new mongoose.Schema(
  {
    mrn: { type: String, unique: true },
    fullName: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 150 },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
    phone: { type: String, required: true, trim: true },
    department: {
      type: String,
      enum: ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General Surgery', 'General Medicine'],
      required: true,
    },
    physician: { type: String, trim: true },
    status: { type: String, enum: ['OPD', 'Admitted', 'Critical', 'Discharged'], default: 'OPD' },
    insurance: { type: String, trim: true },
    notes: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Indexes matching the app's queries (lists are newest-first, optionally filtered)
patientSchema.index({ createdAt: -1 });                  // directory + "new this month"
patientSchema.index({ department: 1, createdAt: -1 });   // department filter
patientSchema.index({ status: 1, createdAt: -1 });       // status filter + status counts

// Auto-generate MRN like MRN-2026-0001
patientSchema.pre('save', async function assignMrn(next) {
  if (this.mrn) return next();
  const year = new Date().getFullYear();
  const seq = await Counter.next(`mrn-${year}`);
  this.mrn = `MRN-${year}-${String(seq).padStart(4, '0')}`;
  next();
});

module.exports = mongoose.model('Patient', patientSchema);
