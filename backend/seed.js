require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Department = require('./models/Department');
const Worker = require('./models/Worker');

const seedAll = async () => {
  await connectDB();

  // 1. Seed default Admin user
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@smartcity.com').toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (existingAdmin) {
    console.log(`Admin account already exists: ${adminEmail}`);
  } else {
    await User.create({
      name: process.env.ADMIN_NAME || 'City Administrator',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      role: 'admin',
    });
    console.log(`Admin account created successfully: ${adminEmail}`);
  }

  // 2. Seed default Worker user
  const workerEmail = (process.env.WORKER_EMAIL || 'worker@smartcity.com').toLowerCase();
  const existingWorkerUser = await User.findOne({ email: workerEmail });
  if (existingWorkerUser) {
    console.log(`Worker login already exists: ${workerEmail}`);
  } else {
    await User.create({
      name: 'Ravi Kumar',
      email: workerEmail,
      password: process.env.WORKER_PASSWORD || 'Worker@123',
      role: 'worker',
    });
    console.log(`Worker login created successfully: ${workerEmail}`);
  }

  // 3. Seed Departments
  const deptNames = [
    'Public Works Department (PWD)',
    'Water & Sanitation',
    'Electricity Board',
  ];
  const deptMap = {};
  for (const name of deptNames) {
    let dept = await Department.findOne({ name });
    if (!dept) {
      dept = await Department.create({ name });
      console.log(`Created department: ${name}`);
    }
    deptMap[name] = dept;
  }

  // 4. Seed Workers (matching original ASP.NET project)
  const workerCount = await Worker.countDocuments();
  if (workerCount === 0) {
    await Worker.insertMany([
      {
        name: 'Ravi Kumar',
        email: workerEmail,
        department: deptMap['Public Works Department (PWD)']._id,
      },
      {
        name: 'Sunita Sharma',
        email: null,
        department: deptMap['Public Works Department (PWD)']._id,
      },
      {
        name: 'Mohammed Ali',
        email: null,
        department: deptMap['Water & Sanitation']._id,
      },
      {
        name: 'Priya Desai',
        email: null,
        department: deptMap['Water & Sanitation']._id,
      },
      {
        name: 'Suresh Patel',
        email: null,
        department: deptMap['Electricity Board']._id,
      },
    ]);
    console.log('Seeded 5 municipal workers.');
  } else {
    const linked = await Worker.findOne({ email: workerEmail });
    if (!linked) {
      const first = await Worker.findOne();
      if (first) {
        first.email = workerEmail;
        await first.save();
        console.log(`Linked worker ${first.name} to ${workerEmail}`);
      }
    } else {
      console.log('Workers already seeded.');
    }
  }

  await mongoose.connection.close();
};

seedAll().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exit(1);
});
