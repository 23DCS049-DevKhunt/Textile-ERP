const express = require('express');
const router = express.Router();
const Challan = require('../models/Challan');
const PurchaseChallan = require('../models/PurchaseChallan');
const EmployeeWork = require('../models/EmployeeWork');
const Contact = require('../models/Contact');
const Employee = require('../models/Employee');

// GET statistical data for charts
router.get('/stats', async (req, res) => {
  try {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();

    // Initialize monthly data
    const monthlyRevenue = new Array(12).fill(0);
    const monthlyExpenses = new Array(12).fill(0);
    const monthlyAdvances = new Array(12).fill(0);

    // Fetch all relevant data for the current year
    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31);

    const challans = await Challan.find({ date: { $gte: startOfYear, $lte: endOfYear } });
    const purchases = await PurchaseChallan.find({ date: { $gte: startOfYear, $lte: endOfYear } });
    const advances = await EmployeeWork.find({ date: { $gte: startOfYear, $lte: endOfYear } });

    // Aggregate monthly data
    challans.forEach(c => {
      const month = new Date(c.date).getMonth();
      monthlyRevenue[month] += c.total;
    });

    purchases.forEach(p => {
      const month = new Date(p.date).getMonth();
      monthlyExpenses[month] += p.total;
    });

    advances.forEach(a => {
      const month = new Date(a.date).getMonth();
      monthlyAdvances[month] += (a.advanceSalary || 0);
    });

    // Top 5 Parties by Revenue
    const topPartiesData = await Challan.aggregate([
      { $group: { _id: "$party", totalRevenue: { $sum: "$total" } } },
      { $sort: { totalRevenue: -1 } },
      { $limit: 5 },
      { $lookup: { from: "contacts", localField: "_id", foreignField: "_id", as: "partyInfo" } },
      { $unwind: "$partyInfo" },
      { $project: { name: "$partyInfo.name", value: "$totalRevenue" } }
    ]);

    // Top 5 Dealers by Purchase
    const topDealersData = await PurchaseChallan.aggregate([
      { $group: { _id: "$dealer", totalPurchase: { $sum: "$total" } } },
      { $sort: { totalPurchase: -1 } },
      { $limit: 5 },
      { $lookup: { from: "contacts", localField: "_id", foreignField: "_id", as: "dealerInfo" } },
      { $unwind: "$dealerInfo" },
      { $project: { name: "$dealerInfo.name", value: "$totalPurchase" } }
    ]);

    res.json({
      labels: months,
      revenue: monthlyRevenue,
      expenses: monthlyExpenses,
      advances: monthlyAdvances,
      totalAdvances: monthlyAdvances.reduce((sum, amount) => sum + amount, 0),
      topParties: topPartiesData,
      topDealers: topDealersData
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
