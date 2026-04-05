import { useState, useEffect } from 'react';
import { Plus, Users, Download, Scissors, IndianRupee, Calendar, X, Trash2, FileText, CheckCircle, Clock } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const API_URL = 'http://localhost:5000/api';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [workHistory, setWorkHistory] = useState([]);
  
  const [newEmp, setNewEmp] = useState({ name: '', number: '', shift: 'day', salary: '' });
  const [stitchForm, setStitchForm] = useState({ stitchNumber: '', bonus: 0 });
  const [advForm, setAdvForm] = useState({ advanceSalary: '' });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get(`${API_URL}/employees`);
      setEmployees(res.data);
    } catch (err) {
      console.error('Error fetching employees:', err);
    }
  };

  const fetchWorkHistory = async (id) => {
    try {
      const res = await axios.get(`${API_URL}/employees/${id}/work`);
      setWorkHistory(res.data);
    } catch (err) {
      console.error('Error fetching work history:', err);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_URL}/employees`, newEmp);
      setShowAddModal(false);
      setNewEmp({ name: '', number: '', shift: 'day', salary: '' });
      fetchEmployees();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEmp = (emp) => {
    setSelectedEmployee(emp);
    fetchWorkHistory(emp._id);
  };

  const handleAddWork = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/employees/${selectedEmployee._id}/work`, stitchForm);
      setStitchForm({ stitchNumber: '', bonus: 0 });
      fetchWorkHistory(selectedEmployee._id);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleAddAdvance = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/employees/${selectedEmployee._id}/work`, advForm);
      setAdvForm({ advanceSalary: '' });
      fetchWorkHistory(selectedEmployee._id);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleDeleteWork = async (workId) => {
    if (confirm('Are you sure you want to delete this work entry?')) {
      try {
        await axios.delete(`${API_URL}/employees/${selectedEmployee._id}/work/${workId}`);
        fetchWorkHistory(selectedEmployee._id);
      } catch (err) {
        alert('Error deleting work entry: ' + (err.response?.data?.error || err.message));
      }
    }
  };

  const calculatePending = (empId, baseSalary) => {
    const history = workHistory;
    const totalBonus = history.reduce((sum, h) => sum + (h.bonus || 0), 0);
    const totalAdvance = history.reduce((sum, h) => sum + (h.advanceSalary || 0), 0);
    return (parseFloat(baseSalary) + totalBonus) - totalAdvance;
  };

  const exportToExcel = () => {
    const data = employees.map(emp => ({
      'Name': emp.name,
      'Phone': emp.number,
      'Shift': emp.shift,
      'Base Salary': emp.salary,
      'Joined Date': new Date(emp.createdAt).toLocaleDateString()
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employees");
    XLSX.writeFile(wb, "Employee_List.xlsx");
  };

  const exportPayrollPDF = () => {
    if (!selectedEmployee) return;
    const doc = new jsPDF();
    doc.text(`Payroll Report: ${selectedEmployee.name}`, 14, 15);
    doc.text(`Phone: ${selectedEmployee.number} | Shift: ${selectedEmployee.shift}`, 14, 22);
    
    const tableData = workHistory.map(h => [
      new Date(h.date).toLocaleDateString(),
      h.stitchNumber || 0,
      `+Rs. ${h.bonus || 0}`,
      `-Rs. ${h.advanceSalary || 0}`
    ]);
    
    doc.autoTable({
      head: [['Date', 'Stitches', 'Bonus', 'Advance']],
      body: tableData,
      startY: 30
    });
    
    const pending = calculatePending(selectedEmployee._id, selectedEmployee.salary);
    doc.text(`Final Net Pending Salary: Rs. ${pending}`, 14, doc.lastAutoTable.finalY + 10);
    doc.save(`${selectedEmployee.name}_Payroll.pdf`);
  };

  return (
    <div className="space-y-6 relative pb-10">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
         <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Users className="w-6 h-6 text-primary-600"/>
              Employee Management
            </h1>
         </div>
         <div className="flex gap-3">
           <button onClick={exportToExcel} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600" title="Export List">
             <Download className="w-5 h-5"/>
           </button>
           <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
             <Plus className="w-5 h-5"/> Add Employee
           </button>
         </div>
      </div>

      {!selectedEmployee ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {employees.map((emp) => (
              <motion.div 
                whileHover={{ scale: 1.02 }}
                key={emp._id}
                onClick={() => handleSelectEmp(emp)}
                className="cursor-pointer bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-xl transition relative group"
              >
                <div className="flex justify-between items-start mb-4">
                   <div>
                     <h3 className="text-lg font-bold text-gray-800">{emp.name}</h3>
                     <p className="text-sm text-gray-500">{emp.number} • {emp.shift.toUpperCase()} Shift</p>
                   </div>
                   <div className="bg-primary-50 p-2 rounded-lg text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition">
                      <Users className="w-5 h-5"/>
                   </div>
                </div>
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-center text-gray-600 font-bold">
                   Base: ₹{emp.salary}
                </div>
              </motion.div>
          ))}
          {employees.length === 0 && (
            <div className="col-span-full py-20 text-center text-gray-400 border-2 border-dashed border-gray-200 rounded-2xl font-medium">
               No employees found. Add your first employee to get started.
            </div>
          )}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setSelectedEmployee(null)} className="text-primary-600 font-bold flex items-center gap-2 hover:bg-primary-50 px-3 py-1.5 rounded-lg">&larr; Back to List</button>
            <div className="h-4 w-px bg-gray-300"></div>
            <button onClick={exportPayrollPDF} className="text-gray-600 font-medium flex items-center gap-2 hover:bg-gray-100 px-3 py-1.5 rounded-lg">
              <Download className="w-4 h-4"/> Download Payroll
            </button>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center border-b border-gray-100 pb-6 mb-8">
               <div>
                  <h2 className="text-3xl font-bold text-gray-800">{selectedEmployee.name}</h2>
                  <p className="text-gray-500 mt-1">{selectedEmployee.number} • {selectedEmployee.shift.toUpperCase()} Shift</p>
               </div>
               <div className="text-right">
                  <p className="text-sm text-gray-500 font-medium mb-1">Total Pending Salary</p>
                  <p className="text-4xl font-black text-primary-600 tracking-tight">
                    ₹ {calculatePending(selectedEmployee._id, selectedEmployee.salary).toFixed(2)}
                  </p>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <form onSubmit={handleAddWork} className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
                  <h3 className="font-bold text-blue-800 mb-4 flex items-center gap-2"><Scissors className="w-5 h-5"/> Daily Stitch Log</h3>
                  <div className="space-y-4">
                     <div className="space-y-1">
                        <label className="text-xs font-bold text-blue-700 uppercase ml-1">Number of Stitches</label>
                        <input type="number" required value={stitchForm.stitchNumber} onChange={e=>setStitchForm({...stitchForm, stitchNumber: e.target.value})} placeholder="0" className="input-field w-full bg-white"/>
                     </div>
                     <div className="space-y-1">
                        <label className="text-xs font-bold text-blue-700 uppercase ml-1">Bonus Amount (₹)</label>
                        <input type="number" value={stitchForm.bonus} onChange={e=>setStitchForm({...stitchForm, bonus: e.target.value})} placeholder="0" className="input-field w-full bg-white"/>
                     </div>
                     <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-200 transition active:scale-95">Save Entry</button>
                  </div>
               </form>
               
               <form onSubmit={handleAddAdvance} className="bg-orange-50/50 p-6 rounded-2xl border border-orange-100">
                  <h3 className="font-bold text-orange-800 mb-4 flex items-center gap-2"><IndianRupee className="w-5 h-5"/> Advance Payment</h3>
                  <div className="space-y-4">
                     <div className="space-y-1">
                        <label className="text-xs font-bold text-orange-700 uppercase ml-1">Amount Given (₹)</label>
                        <input type="number" required value={advForm.advanceSalary} onChange={e=>setAdvForm({...advForm, advanceSalary: e.target.value})} placeholder="0" className="input-field w-full bg-white"/>
                     </div>
                     <button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-orange-200 transition active:scale-95">Issue Payment</button>
                  </div>
               </form>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
             <h3 className="font-bold text-xl text-gray-800 mb-6 flex items-center gap-2"><Calendar className="w-6 h-6 text-primary-600"/> Activity History</h3>
             <div className="overflow-hidden border border-gray-100 rounded-xl">
               <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50 text-xs font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                      <th className="p-4">Date</th>
                      <th className="p-4">Stitches</th>
                      <th className="p-4">Bonus</th>
                      <th className="p-4">Advance</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workHistory.map((h, i) => (
                      <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition">
                        <td className="p-4 text-gray-600 font-medium">{new Date(h.date).toLocaleDateString()}</td>
                        <td className="p-4 font-bold text-gray-800">{h.stitchNumber || 0} pcs</td>
                        <td className="p-4 text-green-600 font-black">{h.bonus > 0 ? `+ ₹${h.bonus}` : '—'}</td>
                        <td className="p-4 text-red-600 font-black">{h.advanceSalary > 0 ? `- ₹${h.advanceSalary}` : '—'}</td>
                        <td className="p-4">
                          <button 
                            onClick={() => handleDeleteWork(h._id)} 
                            className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition"
                            title="Delete this entry"
                          >
                            <Trash2 className="w-4 h-4"/>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {workHistory.length === 0 && (
                      <tr><td colSpan="5" className="p-10 text-center text-gray-400 font-medium">No activity recorded for this employee.</td></tr>
                    )}
                  </tbody>
               </table>
             </div>
          </div>
        </motion.div>
      )}

      {/* Add Employee Modal */}
      <AnimatePresence>
         {showAddModal && (
           <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Register Employee</h2>
                  <button onClick={() => setShowAddModal(false)}><X className="text-gray-500 hover:text-gray-800"/></button>
                </div>
                <form onSubmit={handleAddEmployee} className="space-y-4">
                   <div className="space-y-1">
                      <label className="text-sm font-bold text-gray-700 ml-1">Full Name *</label>
                      <input type="text" required placeholder="Ex: Rajesh Bhai" value={newEmp.name} onChange={e=>setNewEmp({...newEmp, name: e.target.value})} className="input-field" />
                   </div>
                   <div className="space-y-1">
                      <label className="text-sm font-bold text-gray-700 ml-1">Phone Number *</label>
                      <input type="text" required placeholder="Ex: 98123 45678" value={newEmp.number} onChange={e=>setNewEmp({...newEmp, number: e.target.value})} className="input-field" />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                         <label className="text-sm font-bold text-gray-700 ml-1">Shift</label>
                         <select value={newEmp.shift} onChange={e=>setNewEmp({...newEmp, shift: e.target.value})} className="input-field bg-white">
                            <option value="day">Day Shift</option>
                            <option value="night">Night Shift</option>
                         </select>
                      </div>
                      <div className="space-y-1">
                         <label className="text-sm font-bold text-gray-700 ml-1">Base Salary (₹) *</label>
                         <input type="number" required placeholder="Ex: 15000" value={newEmp.salary} onChange={e=>setNewEmp({...newEmp, salary: e.target.value})} className="input-field" />
                      </div>
                   </div>
                   <button type="submit" disabled={loading} className="w-full btn-primary py-3 font-bold mt-2 shadow-lg shadow-primary-200">
                     {loading ? 'Registering...' : 'Add Employee'}
                   </button>
                </form>
             </motion.div>
           </div>
         )}
      </AnimatePresence>
    </div>
  );
}
