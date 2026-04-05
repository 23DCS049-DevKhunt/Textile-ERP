const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const EmployeeWork = require('../models/EmployeeWork');

// Get all employees
router.get('/', async (req, res) => {
  try {
    const employees = await Employee.find().sort({ name: 1 });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single employee
router.get('/:id', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ error: 'Employee not found' });
    
    // Calculate current salary status
    const work = await EmployeeWork.find({ employee: req.params.id });
    const totalBonus = work.reduce((sum, w) => sum + (w.bonus || 0), 0);
    const totalAdvances = work.reduce((sum, w) => sum + (w.advanceSalary || 0), 0);
    const pendingSalary = (employee.salary + totalBonus) - totalAdvances;
    
    res.json({
      ...employee.toObject(),
      totalBonus,
      totalAdvances,
      pendingSalary
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create employee
router.post('/', async (req, res) => {
  try {
    const { name, number, shift, salary } = req.body;
    
    if (!name || !number || !salary) {
      return res.status(400).json({ error: 'Name, number, and salary are required' });
    }
    
    const employee = new Employee({ name, number, shift: shift || 'day', salary });
    await employee.save();
    res.status(201).json(employee);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update employee
router.put('/:id', async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!employee) return res.status(404).json({ error: 'Employee not found' });
    res.json(employee);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete employee
router.delete('/:id', async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ error: 'Employee not found' });
    res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get work details for employee
router.get('/:id/work', async (req, res) => {
  try {
    const work = await EmployeeWork.find({ employee: req.params.id }).sort({ date: -1 });
    res.json(work);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add daily work
router.post('/:id/work', async (req, res) => {
  try {
    const { stitchNumber, bonus, advanceSalary, date } = req.body;
    const work = new EmployeeWork({
      employee: req.params.id,
      stitchNumber: stitchNumber || 0,
      bonus: bonus || 0,
      advanceSalary: advanceSalary || 0,
      date: date || Date.now()
    });
    await work.save();
    res.status(201).json(work);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update work record
router.put('/:empId/work/:workId', async (req, res) => {
  try {
    const work = await EmployeeWork.findByIdAndUpdate(req.params.workId, req.body, {
      new: true,
      runValidators: true
    });
    if (!work) return res.status(404).json({ error: 'Work record not found' });
    res.json(work);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete work record
router.delete('/:empId/work/:workId', async (req, res) => {
  try {
    const work = await EmployeeWork.findByIdAndDelete(req.params.workId);
    if (!work) return res.status(404).json({ error: 'Work record not found' });
    res.json({ message: 'Work record deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get salary summary for employee
router.get('/:id/salary-summary', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ error: 'Employee not found' });
    
    const work = await EmployeeWork.find({ employee: req.params.id });
    const totalBonus = work.reduce((sum, w) => sum + (w.bonus || 0), 0);
    const totalAdvances = work.reduce((sum, w) => sum + (w.advanceSalary || 0), 0);
    const totalStitches = work.reduce((sum, w) => sum + (w.stitchNumber || 0), 0);
    const pendingSalary = (employee.salary + totalBonus) - totalAdvances;
    
    res.json({
      employee: employee.name,
      baseSalary: employee.salary,
      totalBonus,
      totalAdvances,
      pendingSalary,
      totalStitches,
      workDays: work.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
