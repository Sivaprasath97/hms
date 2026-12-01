// Adds random patients and appointments (past week, today, next week) to the database.
// Run: npm run seed:random            -> 40 patients
//      npm run seed:random -- 100     -> 100 patients
// It only ADDS data; nothing existing is changed or deleted.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');

// Must match the physician list in frontend/js/appointments.js
const DOCTORS = [
  { name: 'Dr. Marcus Sterling', department: 'Cardiology' },
  { name: 'Dr. Priya Nair', department: 'Orthopedics' },
  { name: 'Dr. Naomi Patel', department: 'Pediatrics' },
  { name: 'Dr. Alan Grant', department: 'Neurology' },
  { name: 'Dr. Omar Farooq', department: 'General Surgery' },
];
const FIRST_F = ['Aarohi', 'Ananya', 'Diya', 'Kavya', 'Meera', 'Nisha', 'Pooja', 'Priyanka', 'Riya', 'Sneha', 'Divya', 'Lakshmi', 'Fatima', 'Sara', 'Anjali', 'Deepa', 'Keerthana', 'Swathi'];
const FIRST_M = ['Aarav', 'Arjun', 'Rohan', 'Vikram', 'Karthik', 'Rahul', 'Suresh', 'Imran', 'Arun', 'Manoj', 'Siddharth', 'Varun', 'Ganesh', 'Prakash', 'Naveen', 'Ravi', 'Joseph', 'Harish'];
const LAST = ['Sharma', 'Iyer', 'Reddy', 'Nair', 'Kumar', 'Patel', 'Menon', 'Rao', 'Gupta', 'Pillai', 'Das', 'Khan', 'Singh', 'Joshi', 'Krishnan', 'Subramanian', 'Mehta', 'Fernandes'];
const BLOOD = ['O+', 'O+', 'B+', 'B+', 'A+', 'A+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];
const INSURANCE = ['Self-Pay', 'Star Health', 'HDFC ERGO', 'ICICI Lombard', 'Niva Bupa', 'CGHS', 'Ayushman Bharat', ''];
const NOTES = ['', '', '', 'Penicillin allergy', 'Diabetic - Type 2', 'Hypertension', 'Asthma', 'No known allergies', 'Sulfa drug allergy'];
const VISIT_TYPES = ['OPD Consultation', 'OPD Consultation', 'OPD Consultation', 'Follow-up', 'Follow-up', 'Lab Review', 'Emergency Triage'];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const int = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const weighted = (pairs) => { // [[value, weight], ...]
  let r = Math.random() * pairs.reduce((s, p) => s + p[1], 0);
  for (const [v, w] of pairs) if ((r -= w) < 0) return v;
  return pairs[0][0];
};

function randomPatient(createdBy) {
  const gender = Math.random() < 0.5 ? 'Female' : 'Male';
  const doc = pick(DOCTORS);
  const age = doc.department === 'Pediatrics' ? int(1, 16) : int(18, 85);
  return {
    fullName: `${pick(gender === 'Female' ? FIRST_F : FIRST_M)} ${pick(LAST)}`,
    age,
    gender,
    bloodGroup: pick(BLOOD),
    phone: `+91 ${int(70000, 99999)} ${int(10000, 99999)}`,
    department: doc.department,
    physician: doc.name,
    status: weighted([['OPD', 55], ['Admitted', 20], ['Critical', 7], ['Discharged', 18]]),
    insurance: pick(INSURANCE),
    notes: pick(NOTES),
    createdBy,
  };
}

// Status that makes sense for the appointment's time
function statusFor(date, now) {
  const minsAgo = (now - date) / 60000;
  if (minsAgo < -30) return weighted([['Scheduled', 90], ['Cancelled', 10]]);     // future
  if (minsAgo < 0) return weighted([['Checked-In', 60], ['Scheduled', 40]]);      // next 30 min
  if (minsAgo < 30) return weighted([['In Consult', 60], ['Checked-In', 40]]);    // just started
  return weighted([['Completed', 85], ['Cancelled', 15]]);                         // past
}

async function run() {
  const count = Math.max(1, Math.min(parseInt(process.argv[2], 10) || 40, 500));
  await connectDB();
  const admin = await User.findOne({ role: 'Hospital Admin' });

  // Patients (one at a time so each gets the next MRN)
  const patients = [];
  for (let i = 0; i < count; i++) patients.push(await Patient.create(randomPatient(admin && admin._id)));
  console.log(`Added ${patients.length} patients (${patients[0].mrn} … ${patients[patients.length - 1].mrn})`);

  // Appointments: 30-min slots 09:00–16:30, from 7 days ago to 7 days ahead.
  // Skip slots a doctor already has, so nothing is double-booked.
  const now = new Date();
  const from = new Date(now); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - 7);
  const to = new Date(from); to.setDate(to.getDate() + 15);
  const taken = new Set((await Appointment.find({ date: { $gte: from, $lt: to }, status: { $ne: 'Cancelled' } }, 'doctor date'))
    .map((a) => `${a.doctor}|${a.date.getTime()}`));

  const appts = [];
  for (let day = -7; day <= 7; day++) {
    const isWeekend = [0, 6].includes(new Date(from.getTime() + (day + 7) * 864e5).getDay());
    for (const doc of DOCTORS) {
      const n = day === 0 ? int(4, 7) : isWeekend ? int(0, 2) : int(2, 5); // busier today
      const deptPatients = patients.filter((p) => p.department === doc.department);
      for (let k = 0; k < n; k++) {
        const date = new Date(now); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() + day);
        date.setHours(9 + int(0, 7), pick([0, 30]), 0, 0);
        const key = `${doc.name}|${date.getTime()}`;
        if (taken.has(key)) continue;
        taken.add(key);
        appts.push({
          patient: (deptPatients.length && Math.random() < 0.8 ? pick(deptPatients) : pick(patients))._id,
          doctor: doc.name,
          department: doc.department,
          date,
          type: pick(VISIT_TYPES),
          status: statusFor(date, now),
          createdBy: admin && admin._id,
        });
      }
    }
  }
  await Appointment.insertMany(appts);
  const today = appts.filter((a) => a.date.toDateString() === now.toDateString()).length;
  console.log(`Added ${appts.length} appointments (${today} today) between ${from.toDateString()} and ${new Date(to - 1).toDateString()}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
