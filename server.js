const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/studentdb';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Student Schema
const studentSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Name is required'],
    trim: true
  },
  email: { 
    type: String, 
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true
  },
  rollno: { 
    type: Number, 
    required: [true, 'Roll number is required']
  }
}, {
  timestamps: true,
  collection: 'students'
});

const Student = mongoose.model('Student', studentSchema);

// ===== ROUTES =====

// GET all students
app.get('/api/students', async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
    console.log('✅ Students fetched:', students.length);
  } catch (error) {
    console.error('❌ Error fetching students:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// CREATE student
app.post('/api/students', async (req, res) => {
  try {
    console.log('📥 Received student data:', req.body);
    
    const student = new Student({
      name: req.body.name,
      email: req.body.email,
      rollno: req.body.rollno
    });
    
    await student.save();
    console.log('✅ Student saved:', student);
    
    res.status(201).json(student);
  } catch (error) {
    console.error('❌ Error saving student:', error.message);
    res.status(400).json({ error: error.message });
  }
});

// UPDATE student
app.put('/api/students/:id', async (req, res) => {
  try {
    console.log('📝 Updating student:', req.params.id, req.body);
    
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        email: req.body.email,
        rollno: req.body.rollno
      },
      { new: true, runValidators: true }
    );
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    console.log('✅ Student updated:', student);
    res.json(student);
  } catch (error) {
    console.error('❌ Error updating student:', error.message);
    res.status(400).json({ error: error.message });
  }
});

// DELETE student
app.delete('/api/students/:id', async (req, res) => {
  try {
    console.log('🗑️ Deleting student:', req.params.id);
    
    const student = await Student.findByIdAndDelete(req.params.id);
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    console.log('✅ Student deleted:', student);
    res.json({ message: 'Student deleted successfully', data: student });
  } catch (error) {
    console.error('❌ Error deleting student:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ===== CONNECT TO MongoDB =====
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📡 API available at http://localhost:${PORT}/api/students`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    console.log('\n💡 Make sure MongoDB is running:');
    console.log('   - Local: Run "mongod" in terminal');
    console.log('   - Or use MongoDB Atlas cloud URL');
    process.exit(1);
  });

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});