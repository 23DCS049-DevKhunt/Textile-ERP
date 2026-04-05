const express = require('express');
const router = express.Router();
const Challan = require('../models/Challan');
const Contact = require('../models/Contact');
const Employee = require('../models/Employee');
const EmployeeWork = require('../models/EmployeeWork');
const PurchaseChallan = require('../models/PurchaseChallan');

router.get('/', async (req, res) => {
  try {
    const challans = await Challan.find();
    const employees = await Employee.find();
    const purchases = await PurchaseChallan.find();
    const employeeWork = await EmployeeWork.find();
    
    // Total Revenue from Paid or Partial challans
    const totalRevenue = challans.reduce((sum, ch) => sum + (ch.paidAmount || 0), 0);
    
    // Pending Payments from Unpaid or Partial challans
    const pendingPayments = challans.reduce((sum, ch) => {
      const remaining = ch.total - (ch.paidAmount || 0);
      return remaining > 0 ? sum + remaining : sum;
    }, 0);

    // Total Purchase Amount
    const totalPurchases = purchases.reduce((sum, p) => sum + p.total, 0);
    
    // Total Paid to Employees
    const totalAdvances = employeeWork.reduce((sum, w) => sum + (w.advanceSalary || 0), 0);

    const totalParties = await Contact.countDocuments({ type: 'party' });
    const totalDealers = await Contact.countDocuments({ type: 'dealer' });
    
    // Monthly Revenue Chart Data
    const monthlyRevenue = await Challan.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" }
          },
          totalRevenue: { $sum: "$paidAmount" },
          challanCount: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 }
      },
      {
        $project: {
          month: {
            $concat: [
              { $arrayElemAt: [["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], "$_id.month"] },
              " ",
              { $toString: "$_id.year" }
            ]
          },
          revenue: "$totalRevenue",
          count: "$challanCount"
        }
      }
    ]);

    res.json({
      totalRevenue,
      pendingPayments,
      recentChallansCount: challans.length,
      totalParties,
      totalDealers,
      totalEmployees: employees.length,
      totalPurchases,
      totalAdvances,
      monthlyRevenue,
      stats: {
        challans: {
          total: challans.length,
          paid: challans.filter(c => c.paymentStatus === 'Paid').length,
          pending: challans.filter(c => c.paymentStatus === 'Pending').length,
          partial: challans.filter(c => c.paymentStatus === 'Partial').length
        },
        purchases: {
          total: purchases.length,
          paid: purchases.filter(p => p.paymentStatus === 'Paid').length,
          pending: purchases.filter(p => p.paymentStatus === 'Pending').length,
          partial: purchases.filter(p => p.paymentStatus === 'Partial').length
        },
        employees: employees.length,
        totalStitches: employeeWork.reduce((sum, w) => sum + (w.stitchNumber || 0), 0)
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
