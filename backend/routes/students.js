const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Student = require('../models/Student');

// In-memory storage fallback
let inMemoryStudents = [
  {
    _id: '1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@school.com',
    grade: '10th Grade',
    status: 'Active',
    createdAt: new Date()
  },
  {
    _id: '2',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@school.com',
    grade: '11th Grade',
    status: 'Active',
    createdAt: new Date()
  }
];
let nextId = 3;

// Get all students
router.get('/', async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.json(inMemoryStudents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    }
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    console.error('Error fetching students:', err);
    res.json(inMemoryStudents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  }
});

// Create a new student
router.post('/', async (req, res) => {
  try {
    const { firstName, lastName, email, grade, status } = req.body;
    
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      // Use in-memory storage
      const newStudent = {
        _id: nextId.toString(),
        firstName,
        lastName,
        email,
        grade,
        status: status || 'Active',
        createdAt: new Date()
      };
      inMemoryStudents.push(newStudent);
      nextId++;
      return res.status(201).json(newStudent);
    }
    
    const student = new Student({
      firstName,
      lastName,
      email,
      grade,
      status
    });

    const newStudent = await student.save();
    res.status(201).json(newStudent);
  } catch (err) {
    console.error('Error creating student:', err);
    res.status(400).json({ message: err.message });
  }
});

// Update a student
router.put('/:id', async (req, res) => {
  try {
    const { firstName, lastName, email, grade, status } = req.body;
    
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      // Use in-memory storage
      const studentIndex = inMemoryStudents.findIndex(s => s._id === req.params.id);
      if (studentIndex === -1) {
        return res.status(404).json({ message: "Student not found" });
      }
      
      inMemoryStudents[studentIndex] = {
        ...inMemoryStudents[studentIndex],
        firstName,
        lastName,
        email,
        grade,
        status
      };
      
      return res.json(inMemoryStudents[studentIndex]);
    }
    
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      {
        firstName,
        lastName,
        email,
        grade,
        status
      },
      { new: true, runValidators: true }
    );
    if (!updatedStudent) return res.status(404).json({ message: "Student not found" });
    res.json(updatedStudent);
  } catch (err) {
    console.error('Error updating student:', err);
    res.status(400).json({ message: err.message });
  }
});

// Delete a student
router.delete('/:id', async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      // Use in-memory storage
      const studentIndex = inMemoryStudents.findIndex(s => s._id === req.params.id);
      if (studentIndex === -1) {
        return res.status(404).json({ message: "Student not found" });
      }
      
      inMemoryStudents.splice(studentIndex, 1);
      return res.json({ message: 'Student deleted successfully' });
    }
    
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    console.error('Error deleting student:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
