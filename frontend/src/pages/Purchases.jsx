import { useState, useEffect } from 'react';
import { Plus, ShoppingCart, Download, Image as ImageIcon, X, Trash2, FileText } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const API_URL = 'http://localhost:5000/api';

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [formData, setFormData] = useState({
    dealer: '',
    items: [{ name: '', qty: 1, price: 0 }],
    paymentStatus: 'Pending'
  });

  useEffect(() => {
    fetchPurchases();
    fetchDealers();
  }, []);

  const fetchPurchases = async () => {
    try {
      const res = await axios.get(`${API_URL}/purchases`);
      setPurchases(res.data);
    } catch (err) {
      console.error('Error fetching purchases:', err);
    }
  };

  const fetchDealers = async () => {
    try {
      const res = await axios.get(`${API_URL}/contacts?type=dealer`);
      setDealers(res.data);
    } catch (err) {
      console.error('Error fetching dealers:', err);
    }
  };

  const updateItem = (index, field, value) => {
    const newItems = formData.items.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: (field === 'qty' || field === 'price') ? parseFloat(value) || 0 : value };
      }
      return item;
    });
    setFormData({ ...formData, items: newItems });
  };

  const handleAddItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { name: '', qty: 1, price: 0 }]
    }));
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => sum + (item.qty * item.price), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) return alert('Please upload an invoice image.');
    setLoading(true);

    const data = new FormData();
    data.append('dealer', formData.dealer);
    data.append('total', calculateTotal());
    data.append('paymentStatus', formData.paymentStatus);
    data.append('items', JSON.stringify(formData.items));
    data.append('image', imageFile);

    try {
      await axios.post(`${API_URL}/purchases`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowAddModal(false);
      setImageFile(null);
      setFormData({
        dealer: '',
        items: [{ name: '', qty: 1, price: 0 }],
        paymentStatus: 'Pending'
      });
      fetchPurchases();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this record?')) {
      try {
        await axios.delete(`${API_URL}/purchases/${id}`);
        fetchPurchases();
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }
  };

  const exportToExcel = () => {
    const data = purchases.map(p => ({
      'Dealer': p.dealer?.name || 'N/A',
      'Date': new Date(p.date).toLocaleDateString(),
      'Items': p.items.map(i => i.name).join(', '),
      'Total Amount': p.total,
      'Status': p.paymentStatus
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Purchases");
    XLSX.writeFile(wb, "Purchase_Records.xlsx");
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text("Dealer Purchase Report", 14, 15);
    const tableData = purchases.map(p => [
      p.dealer?.name || 'N/A',
      new Date(p.date).toLocaleDateString(),
      p.items.map(i => i.name).join(', '),
      `Rs. ${p.total}`,
      p.paymentStatus
    ]);
    doc.autoTable({
      head: [['Dealer', 'Date', 'Items', 'Total', 'Status']],
      body: tableData,
      startY: 20
    });
    doc.save("Purchases_Report.pdf");
  };

  return (
    <div className="space-y-6 relative pb-10">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-20 z-20">
         <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <ShoppingCart className="w-6 h-6 text-primary-600"/>
              Purchase Records
            </h1>
            <p className="text-gray-500 text-sm mt-1">Dealer inventory tracking</p>
         </div>
         <div className="flex gap-3">
           <button onClick={exportToExcel} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600" title="Excel">
             <Download className="w-5 h-5"/>
           </button>
           <button onClick={exportToPDF} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600" title="PDF">
             <FileText className="w-5 h-5"/>
           </button>
           <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2 ml-2">
             <Plus className="w-5 h-5"/> Add Purchase
           </button>
         </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
         {purchases.map((pc) => (
           <div key={pc._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center group relative overflow-hidden">
              <div className="flex items-center gap-6">
                {pc.imageUrl ? (
                  <img 
                    src={`http://localhost:5000${pc.imageUrl}`} 
                    className="w-24 h-24 object-cover rounded-xl border border-gray-200 cursor-pointer hover:opacity-80 transition" 
                    alt="Invoice" 
                    onClick={() => setPreviewImage(`http://localhost:5000${pc.imageUrl}`)}
                  />
                ) : (
                  <div className="w-24 h-24 bg-gray-100 flex items-center justify-center rounded-xl"><ImageIcon className="text-gray-400 w-8 h-8"/></div>
                )}
                <div>
                   <h3 className="text-lg font-bold text-gray-800">{pc.dealer?.name || 'Dealer Record'}</h3>
                   <p className="text-gray-500">{new Date(pc.date).toLocaleDateString()}</p>
                   <div className="mt-2 text-sm text-gray-600">
                      {pc.items.map((i, idx) => (
                        <span key={idx} className="bg-gray-100 px-2 py-1 rounded mr-2 inline-block mb-1">{i.name} ({i.qty})</span>
                      ))}
                   </div>
                </div>
              </div>
              <div className="flex items-center gap-8">
                 <div className="text-right">
                    <p className="text-2xl font-black text-gray-800">₹ {pc.total}</p>
                    <span className={`px-3 py-1 mt-2 inline-block rounded-full text-xs font-bold ${
                       pc.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                     }`}>
                       {pc.paymentStatus}
                     </span>
                 </div>
                 <button onClick={() => handleDelete(pc._id)} className="p-2 text-red-400 hover:text-red-600 transition">
                    <Trash2 className="w-5 h-5"/>
                 </button>
              </div>
           </div>
         ))}
         {purchases.length === 0 && (
           <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-300">
             <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4"/>
             <p className="text-gray-500 font-medium">Dealer Items list will appear here.</p>
           </div>
         )}
      </div>

      <AnimatePresence>
         {showAddModal && (
           <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Add Dealer Purchase</h2>
                  <button onClick={() => setShowAddModal(false)}><X className="text-gray-500 hover:text-gray-800"/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                   <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Dealer *</label>
                      <select 
                        className="input-field py-2 bg-white" 
                        value={formData.dealer} 
                        onChange={(e) => setFormData({...formData, dealer: e.target.value})}
                        required
                      >
                        <option value="">Select a Dealer</option>
                        {dealers.map(d => (
                          <option key={d._id} value={d._id}>{d.name}</option>
                        ))}
                      </select>
                   </div>

                   <div>
                     <label className="block text-sm font-bold text-gray-700 mb-2 border-b pb-2">Items</label>
                     <div className="space-y-2 mb-3">
                        {formData.items.map((item, idx) => (
                          <div key={idx} className="flex gap-2">
                             <input type="text" placeholder="Item Name" value={item.name} onChange={(e) => updateItem(idx, 'name', e.target.value)} className="input-field py-2 flex-2" required />
                             <input type="number" placeholder="Qty" value={item.qty} onChange={(e) => updateItem(idx, 'qty', e.target.value)} className="input-field py-2 flex-1" required />
                             <input type="number" placeholder="Rate" value={item.price} onChange={(e) => updateItem(idx, 'price', e.target.value)} className="input-field py-2 flex-1" required />
                             <button type="button" onClick={() => setFormData({ ...formData, items: formData.items.filter((_, i) => i !== idx) })} className="text-red-500 hover:text-red-700 p-2">
                               <Trash2 className="w-4 h-4"/>
                             </button>
                          </div>
                        ))}
                     </div>
                     <button type="button" onClick={handleAddItem} className="text-primary-600 font-bold text-sm">+ Add Item</button>
                   </div>

                   <div>
                     <label className="block text-sm font-bold text-gray-700 mb-2">Upload Invoice Image (MANDATORY)</label>
                     <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="input-field bg-gray-50 py-2" required />
                   </div>

                   <div>
                     <label className="block text-sm font-bold text-gray-700 mb-2">Payment Status</label>
                     <select value={formData.paymentStatus} onChange={(e) => setFormData({...formData, paymentStatus: e.target.value})} className="input-field py-2 bg-white">
                        <option value="Pending">Pending</option>
                        <option value="Paid">Paid</option>
                     </select>
                   </div>

                   <button type="submit" disabled={loading} className="w-full btn-primary py-3 font-bold text-lg">
                     {loading ? 'Saving...' : 'Save Purchase Record'}
                   </button>
                </form>
             </motion.div>
           </div>
         )}
      </AnimatePresence>

      {/* Image Preview Modal */}
      <AnimatePresence>
         {previewImage && (
           <div className="fixed inset-0 bg-black/80 z-[70] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setPreviewImage(null)}>
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative max-w-4xl max-h-[90vh]">
                <img src={previewImage} alt="Invoice Preview" className="max-w-full max-h-full object-contain rounded-lg" />
                <button onClick={() => setPreviewImage(null)} className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70">
                  <X className="w-6 h-6"/>
                </button>
             </motion.div>
           </div>
         )}
      </AnimatePresence>
    </div>
  );
}
