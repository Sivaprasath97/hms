// Seeds sample login accounts (and demo patients/appointments when the database has none).
// Run: npm run seed
// Safe to re-run: it never deletes registered users or existing patient data.
// Sample accounts are created, or reset to the passwords below if they already exist.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');

const SAMPLE_USERS = [
  { fullName: 'Admin User', email: 'admin@medcore.local', phone: '+91 90000 00000', role: 'Hospital Admin', password: 'Admin@123' },
  { fullName: 'Staff User', email: 'user@medcore.local', phone: '+91 90000 00001', role: 'Receptionist', password: 'User@1234' },
];

async function upsertUser(data) {
  let user = await User.findOne({ email: data.email }).select('+password');
  const created = !user;
  if (!user) user = new User(data);
  else Object.assign(user, data); // password is re-hashed by the model's pre-save hook
  await user.save();
  return { user, created };
}

async function seedDemoData(admin) {
  if (await Patient.countDocuments()) {
    console.log('Patients already exist - skipping demo patients and appointments.');
    return;
  }
  const patientData = [
    { fullName: 'Maya Lin', age: 34, gender: 'Female', bloodGroup: 'O+', phone: '+91 98765 11111', department: 'Cardiology', physician: 'Dr. Marcus Sterling', status: 'OPD' },
    { fullName: 'Rahul Verma', age: 58, gender: 'Male', bloodGroup: 'B+', phone: '+91 98765 22222', department: 'Neurology', physician: 'Dr. Alan Grant', status: 'Admitted' },
    { fullName: 'Clara Henderson', age: 7, gender: 'Female', bloodGroup: 'A-', phone: '+91 98765 33333', department: 'Pediatrics', physician: 'Dr. Naomi Patel', status: 'OPD' },
    { fullName: 'Arjun Mehta', age: 72, gender: 'Male', bloodGroup: 'AB+', phone: '+91 98765 44444', department: 'Cardiology', physician: 'Dr. Marcus Sterling', status: 'Critical' },
    { fullName: 'Sofia Reyes', age: 45, gender: 'Female', bloodGroup: 'O-', phone: '+91 98765 55555', department: 'Orthopedics', physician: 'Dr. Priya Nair', status: 'Discharged' },
  ];
  // create one by one so MRNs are generated in order
  const patients = [];
  for (const p of patientData) patients.push(await Patient.create({ ...p, createdBy: admin._id }));

  const at = (h, m) => {
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
  };
  await Appointment.insertMany([
    { patient: patients[0]._id, doctor: 'Dr. Marcus Sterling', department: 'Cardiology', date: at(9, 30), status: 'Completed' },
    { patient: patients[2]._id, doctor: 'Dr. Naomi Patel', department: 'Pediatrics', date: at(10, 15), status: 'In Consult' },
    { patient: patients[1]._id, doctor: 'Dr. Alan Grant', department: 'Neurology', date: at(11, 0), type: 'Follow-up', status: 'Checked-In' },
    { patient: patients[4]._id, doctor: 'Dr. Priya Nair', department: 'Orthopedics', date: at(14, 30), type: 'Follow-up' },
    { patient: patients[3]._id, doctor: 'Dr. Marcus Sterling', department: 'Cardiology', date: at(16, 0), type: 'Lab Review' },
  ].map((a) => ({ ...a, createdBy: admin._id })));
  console.log(`Added ${patients.length} demo patients and 5 appointments for today.`);
}

async function seed() {
  await connectDB();

  let admin;
  for (const data of SAMPLE_USERS) {
    const { user, created } = await upsertUser(data);
    if (data.role === 'Hospital Admin') admin = user;
    console.log(`${created ? 'Created' : 'Reset  '} ${data.role.padEnd(14)} ${data.email}`);
  }
  await seedDemoData(admin);

  console.log('\nSample logins:');
  for (const u of SAMPLE_USERS) console.log(`  ${u.role.padEnd(14)} ${u.email.padEnd(22)} ${u.password}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
