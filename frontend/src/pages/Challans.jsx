import { useState, useEffect } from 'react';
import { Plus, FileText, Download, Eye, CheckCircle, Clock, X, ChevronDown, Trash2, Edit, Search } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const API_URL = 'http://localhost:5000/api';

export default function Challans() {
  const [challans, setChallans] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [partyOptions, setPartyOptions] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [previewChallan, setPreviewChallan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [viewStatus, setViewStatus] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [selectedParty, setSelectedParty] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingChallan, setEditingChallan] = useState(null);
  const [formData, setFormData] = useState({
    partyName: '',
    ownerName: '',
    mobile: '',
    items: [{ name: '', qty: 1, unit: 'meter', price: 0, gst: 0, photo: '' }],
    gstMode: 'Auto',
    paymentStatus: 'Pending'
  });

  useEffect(() => {
    fetchChallans();
    fetchContacts();
  }, []);

  useEffect(() => {
    const query = formData.partyName.trim();
    if (!query) {
      setPartyOptions([]);
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        const res = await axios.get(`${API_URL}/party/search`, {
          params: { type: 'party', q: query }
        });
        setPartyOptions(res.data);
      } catch (err) {
        console.error('Party search error:', err);
      }
    }, 250);

    return () => clearTimeout(timeout);
  }, [formData.partyName]);

  const fetchChallans = async () => {
    try {
      const res = await axios.get(`${API_URL}/challans`);
      setChallans(res.data);
    } catch (err) {
      console.error('Error fetching challans:', err);
    }
  };

  const fetchContacts = async () => {
    try {
      const res = await axios.get(`${API_URL}/contacts`, { params: { type: 'party' } });
      setContacts(res.data);
    } catch (err) {
      console.error('Error fetching contacts:', err);
    }
  };

  const resetForm = () => {
    setSelectedParty(null);
    setEditingChallan(null);
    setIsEditing(false);
    setFormData({
      partyName: '',
      ownerName: '',
      mobile: '',
      items: [{ name: '', qty: 1, unit: 'meter', price: 0, gst: 0, photo: '' }],
      gstMode: 'Auto',
      paymentStatus: 'Pending'
    });
  };

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const openEditModal = (challan) => {
    setSelectedParty({
      id: challan.party?._id,
      name: challan.party?.name || '',
      ownerName: challan.party?.ownerName || '',
      phone: challan.party?.phone || ''
    });
    setEditingChallan(challan);
    setIsEditing(true);
    setFormData({
      partyName: challan.party?.name || '',
      ownerName: challan.party?.ownerName || '',
      mobile: challan.party?.phone || '',
      items: challan.items.map((item) => ({
        name: item.name,
        qty: item.qty,
        unit: item.unit,
        price: item.rate,
        gst: item.gst || 0,
        photo: item.imageUrl || item.photo || ''
      })),
      gstMode: challan.gstMode || 'Auto',
      paymentStatus: challan.paymentStatus || 'Pending'
    });
    setShowAddModal(true);
  };

  const handlePartyNameChange = (value) => {
    setSelectedParty(null);
    setFormData({ ...formData, partyName: value });
  };

  const handleSelectParty = (party) => {
    setSelectedParty({ id: party._id, name: party.name, ownerName: party.ownerName || '', phone: party.phone || '' });
    setFormData({
      ...formData,
      partyName: party.name,
      ownerName: party.ownerName || '',
      mobile: party.phone || ''
    });
    setPartyOptions([]);
  };

  const handleAddItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { name: '', qty: 1, unit: 'meter', price: 0, gst: 0, photo: '' }]
    }));
  };

  const updateItem = (index, field, value) => {
    const newItems = formData.items.map((item, i) => {
      if (i !== index) return item;
      if (field === 'qty' || field === 'price' || field === 'gst') {
        return { ...item, [field]: parseFloat(value) || 0 };
      }
      return { ...item, [field]: value };
    });
    setFormData({ ...formData, items: newItems });
  };

  const handleRemoveItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handlePhotoChange = (index, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateItem(index, 'photo', reader.result || '');
    reader.readAsDataURL(file);
  };

  const calculateTotals = () => {
    const subtotal = formData.items.reduce((sum, item) => sum + (item.qty * item.price), 0);
    const itemTax = formData.items.reduce((sum, item) => sum + ((item.qty * item.price) * (item.gst || 0) / 100), 0);
    if (formData.gstMode === 'Auto') {
      return { subtotal, total: subtotal * 1.05, cgst: subtotal * 0.025, sgst: subtotal * 0.025 };
    }
    return { subtotal, total: subtotal + itemTax, cgst: itemTax / 2, sgst: itemTax / 2 };
  };

  const { total, subtotal, cgst, sgst } = calculateTotals();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.partyName.trim()) {
      return alert('Company name is required');
    }
    if (!formData.mobile.trim()) {
      return alert('Mobile number is required');
    }
    if (!formData.items.length || formData.items.some((item) => !item.name.trim() || item.qty <= 0)) {
      return alert('Please fill at least one item with a name and quantity');
    }

    setLoading(true);

    const payload = {
      party: selectedParty?.id ? selectedParty.id : {
        name: formData.partyName.trim(),
        ownerName: formData.ownerName.trim(),
        phone: formData.mobile.trim()
      },
      items: formData.items.map((item) => ({
        name: item.name.trim(),
        qty: item.qty,
        unit: item.unit,
        rate: item.price,
        gst: item.gst,
        photo: item.photo
      })),
      gstMode: formData.gstMode,
      cgst,
      sgst,
      total,
      mobile: formData.mobile.trim()
    };

    try {
      if (isEditing && editingChallan) {
        await axios.put(`${API_URL}/challans/${editingChallan._id}`, payload);
      } else {
        await axios.post(`${API_URL}/challans`, payload);
      }
      setShowAddModal(false);
      resetForm();
      fetchChallans();
      fetchContacts();
    } catch (err) {
      alert('Error saving challan: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this challan?')) {
      try {
        await axios.delete(`${API_URL}/challans/${id}`);
        fetchChallans();
      } catch (err) {
        alert('Error deleting: ' + (err.response?.data?.error || err.message));
      }
    }
  };

  const handleStatusChange = async (id, value) => {
    try {
      await axios.patch(`${API_URL}/challans/${id}`, { deliveryStatus: value });
      fetchChallans();
    } catch (err) {
      alert('Error updating status: ' + (err.response?.data?.error || err.message));
    }
  };

  const showPreview = (challan) => {
    setPreviewChallan(challan);
  };

  const downloadChallanPdf = (challan) => {
    const doc = new jsPDF('p', 'pt', 'a4');
    const width = doc.internal.pageSize.getWidth();
    const margin = 40;
    let currentY = 40;

    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('CHALLAN', width / 2, currentY, { align: 'center' });

    currentY += 30;
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text(`Challan No: ${challan.challanNumber}`, margin, currentY);
    doc.text(`Date: ${new Date(challan.date).toLocaleDateString()}`, width - margin, currentY, { align: 'right' });

    currentY += 25;
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Company Details', margin, currentY);
    currentY += 18;
    doc.setFont(undefined, 'normal');
    doc.text(`${challan.party?.name || 'N/A'}`, margin, currentY);
    currentY += 16;
    doc.setFont(undefined, 'bold');
    doc.text('Owner:', margin, currentY);
    doc.setFont(undefined, 'normal');
    doc.text(`${challan.party?.ownerName || 'N/A'}`, margin + 50, currentY);
    currentY += 16;
    doc.setFont(undefined, 'bold');
    doc.text('Mobile:', margin, currentY);
    doc.setFont(undefined, 'normal');
    doc.text(`${challan.party?.phone || 'N/A'}`, margin + 50, currentY);

    currentY += 24;
    doc.setFont(undefined, 'bold');
    doc.text('Status:', margin, currentY);
    doc.setFont(undefined, 'normal');
    doc.text(`${challan.deliveryStatus === 'completed' ? 'Completed' : 'Pending'}`, margin + 50, currentY);
    doc.setFont(undefined, 'bold');
    doc.text('Payment:', width - margin - 120, currentY);
    doc.setFont(undefined, 'normal');
    doc.text(`${challan.paymentStatus || 'N/A'}`, width - margin, currentY, { align: 'right' });

    currentY += 28;
    doc.autoTable({
      startY: currentY,
      head: [['Item', 'Qty', 'Unit', 'Rate', 'Subtotal']],
      body: challan.items.map((item) => {
        const quantity = item.qty ?? item.quantity ?? 0;
        return [
          item.name || '-',
          quantity,
          item.unit || '-',
          `₹${(item.rate != null ? item.rate.toFixed(2) : '0.00')}`,
          `₹${(quantity * (item.rate || 0)).toFixed(2)}`
        ];
      }),
      styles: { fontSize: 10 },
      headStyles: { fillColor: [244, 244, 244], textColor: [34, 34, 34], fontStyle: 'bold' },
      margin: { left: margin, right: margin }
    });

    const finalY = doc.lastAutoTable?.finalY || currentY + 100;
    currentY = finalY + 20;

    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Totals', margin, currentY);
    currentY += 18;
    doc.setFont(undefined, 'normal');
    doc.text(`CGST: ₹${challan.cgst?.toFixed?.(2) ?? '0.00'}`, margin, currentY);
    doc.text(`SGST: ₹${challan.sgst?.toFixed?.(2) ?? '0.00'}`, margin + 180, currentY);
    doc.text(`Total: ₹${challan.total?.toFixed?.(2) ?? '0.00'}`, width - margin, currentY, { align: 'right' });

    doc.save(`Challan-${challan.challanNumber}.pdf`);
  };

  const filteredChallans = challans.filter((ch) => {
    if (viewStatus === 'pending') return ch.deliveryStatus === 'pending';
    if (viewStatus === 'completed') return ch.deliveryStatus === 'completed';
    return true;
  }).filter((ch) => {
    if (!searchText.trim()) return true;
    const term = searchText.toLowerCase();
    return ch.party?.name?.toLowerCase().includes(term) || ch.party?.phone?.toLowerCase().includes(term) || ch.challanNumber?.toLowerCase().includes(term);
  });

  const exportToExcel = () => {
    const data = filteredChallans.map((ch) => ({
      'Challan No': ch.challanNumber,
      'Party': ch.party?.name || 'N/A',
      'Owner': ch.party?.ownerName || 'N/A',
      'Mobile': ch.party?.phone || 'N/A',
      'Status': ch.deliveryStatus,
      'Total Amount': ch.total
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Challans');
    XLSX.writeFile(wb, 'Challans_Registry.xlsx');
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Challan Registry Report', 14, 15);
    const tableData = filteredChallans.map((ch) => [
      ch.challanNumber,
      ch.party?.name || 'N/A',
      ch.party?.phone || 'N/A',
      new Date(ch.date).toLocaleDateString(),
      ch.deliveryStatus,
      `₹${ch.total}`
    ]);
    doc.autoTable({
      head: [['Challan No', 'Party', 'Mobile', 'Date', 'Status', 'Total']],
      body: tableData,
      startY: 20
    });
    doc.save('Challans_Report.pdf');
  };

  return (
    <div className="space-y-6 relative pb-10">
      <div className="flex flex-col gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-20 z-20 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary-600" />
            Challan Registry
          </h1>
          <p className="text-sm text-gray-500 mt-1">Create, search, and manage challans with smart party autocomplete.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={exportToExcel} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600" title="Excel">
            <Download className="w-5 h-5" />
          </button>
          <button onClick={exportToPDF} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600" title="PDF">
            <FileText className="w-5 h-5" />
          </button>
          <button onClick={openAddModal} className="btn-primary flex items-center gap-2 ml-2">
            <Plus className="w-5 h-5" /> Create Challan
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_320px]">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-gray-600 w-full max-w-xl">
              <Search className="w-4 h-4" />
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="input-field w-full"
                placeholder="Search by company, mobile, or challan number"
              />
            </div>
            <div className="flex gap-2">
              {['all', 'pending', 'completed'].map((status) => (
                <button
                  key={status}
                  onClick={() => setViewStatus(status)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${viewStatus === status ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {filteredChallans.length === 0 ? (
            <div className="p-10 text-center text-gray-400">No challans found.</div>
          ) : (
            filteredChallans.map((ch) => (
              <div key={ch._id} className="border-b border-gray-100 last:border-0">
                <div onClick={() => setExpandedId(expandedId === ch._id ? null : ch._id)} className="flex flex-col gap-4 p-4 cursor-pointer hover:bg-gray-50 transition rounded-lg">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-bold text-lg text-gray-800">{ch.party?.name || 'Party Assigned'}</p>
                      <p className="text-sm text-gray-500">{ch.challanNumber} • {new Date(ch.date).toLocaleDateString()}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`px-4 py-1.5 rounded-full text-sm font-bold ${ch.deliveryStatus === 'completed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                        {ch.deliveryStatus === 'completed' ? 'Completed' : 'Pending'}
                      </span>
                      <p className="font-black text-xl text-gray-800">₹{ch.total}</p>
                      <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${expandedId === ch._id ? 'rotate-180' : ''}`} />
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {expandedId === ch._id && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden bg-gray-50 mx-4 mb-4 rounded-xl border border-gray-100">
                      <div className="p-6 space-y-4">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                          <div>
                            <h4 className="font-semibold text-gray-800 uppercase text-xs tracking-wider">Challan Details</h4>
                            <p className="text-sm text-gray-600">{ch.party?.ownerName ? `Owner: ${ch.party.ownerName}` : 'Owner not set'} · {ch.party?.phone || 'No phone set'}</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => openEditModal(ch)} className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 font-semibold flex items-center gap-2">
                              <Edit className="w-4 h-4" /> Edit
                            </button>
                            <button onClick={() => handleDelete(ch._id)} className="px-4 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 font-semibold flex items-center gap-2">
                              <Trash2 className="w-4 h-4" /> Delete
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="space-y-2">
                            <p className="text-sm text-gray-500">Current Status</p>
                            <select value={ch.deliveryStatus} onChange={(e) => handleStatusChange(ch._id, e.target.value)} className="input-field py-2 bg-white w-full">
                              <option value="pending">Pending</option>
                              <option value="completed">Completed</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm text-gray-500">Total Items</p>
                            <p className="text-lg font-semibold text-gray-800">{ch.items.length}</p>
                          </div>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
                          <table className="w-full text-left">
                            <thead>
                              <tr className="text-gray-500 text-sm border-b">
                                <th className="pb-2 font-medium">Item Name</th>
                                <th className="pb-2 font-medium">Quantity</th>
                                <th className="pb-2 font-medium">Unit</th>
                                <th className="pb-2 font-medium">Rate</th>
                                <th className="pb-2 font-medium text-right">Subtotal</th>
                              </tr>
                            </thead>
                            <tbody>
                              {ch.items.map((item, i) => {
                                const quantity = item.qty ?? item.quantity ?? 0;
                                return (
                                  <tr key={i} className="text-gray-800 border-b border-gray-100 last:border-0">
                                    <td className="py-3 font-medium">{item.name}</td>
                                    <td className="py-3">{quantity}</td>
                                    <td className="py-3">{item.unit}</td>
                                    <td className="py-3">₹{item.rate}</td>
                                    <td className="py-3 text-right">₹{(quantity * item.rate).toFixed(2)}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-t border-gray-200 pt-4">
                          <div className="text-sm text-gray-600">
                            <p>GST Mode: <span className="font-bold">{ch.gstMode}</span></p>
                            {ch.gstMode === 'Auto' && <p>Auto GST: CGST ₹{ch.cgst.toFixed(2)} | SGST ₹{ch.sgst.toFixed(2)}</p>}
                          </div>
                          <div className="flex gap-3">
                            <button className="px-5 py-2 text-primary-600 bg-primary-50 rounded-lg font-bold hover:bg-primary-100">Send WhatsApp</button>
                            <button onClick={() => showPreview(ch)} className="px-5 py-2 text-white bg-primary-600 rounded-lg font-bold hover:bg-primary-700 flex items-center gap-2">
                              <Eye className="w-4 h-4" /> Preview
                            </button>
                            <button onClick={() => downloadChallanPdf(ch)} className="px-5 py-2 text-white bg-gray-800 rounded-lg font-bold hover:bg-gray-900 flex items-center gap-2">
                              <Download className="w-4 h-4" /> PDF
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">{isEditing ? 'Edit Challan' : 'Create New Challan'}</h2>
                  <p className="text-sm text-gray-500">Use autocomplete to find existing parties or add a new party instantly.</p>
                </div>
                <button onClick={() => setShowAddModal(false)}><X className="text-gray-500 hover:text-gray-800" /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="relative md:col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Company Name *</label>
                    <input
                      value={formData.partyName}
                      onChange={(e) => handlePartyNameChange(e.target.value)}
                      onFocus={() => setPartyOptions(partyOptions)}
                      onBlur={() => setTimeout(() => setPartyOptions([]), 150)}
                      className="input-field w-full py-2"
                      placeholder="Search or type company name"
                      required
                    />
                    {partyOptions.length > 0 && (
                      <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                        {partyOptions.map((party) => (
                          <button
                            type="button"
                            key={party._id}
                            onMouseDown={() => handleSelectParty(party)}
                            className="w-full text-left px-4 py-3 hover:bg-gray-100"
                          >
                            <p className="font-semibold text-gray-800">{party.name}</p>
                            <p className="text-xs text-gray-500">{party.ownerName ? `${party.ownerName} · ` : ''}{party.phone || 'No mobile'}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Owner Name</label>
                    <input
                      value={formData.ownerName}
                      onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                      className="input-field w-full py-2"
                      placeholder="Owner or contact person"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Mobile No *</label>
                    <input
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                      className="input-field w-full py-2"
                      placeholder="Enter mobile number"
                      required
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-800">Item List</h3>
                    <button type="button" onClick={handleAddItem} className="text-primary-600 font-semibold">+ Add Item</button>
                  </div>
                  <div className="space-y-4">
                    {formData.items.map((item, index) => (
                      <div key={index} className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr_80px] items-end bg-white p-4 rounded-2xl border border-gray-200">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Item Name</label>
                          <input
                            value={item.name}
                            onChange={(e) => updateItem(index, 'name', e.target.value)}
                            className="input-field w-full py-2"
                            placeholder="Item description"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Qty</label>
                          <input
                            type="number"
                            min="1"
                            value={item.qty}
                            onChange={(e) => updateItem(index, 'qty', e.target.value)}
                            className="input-field w-full py-2"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Unit</label>
                          <select value={item.unit} onChange={(e) => updateItem(index, 'unit', e.target.value)} className="input-field w-full py-2">
                            <option value="meter">Meter</option>
                            <option value="pcs">Pieces</option>
                            <option value="kg">Kg</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Price (₹)</label>
                          <input
                            type="number"
                            min="0"
                            value={item.price}
                            onChange={(e) => updateItem(index, 'price', e.target.value)}
                            className="input-field w-full py-2"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-700 mb-2">GST %</label>
                          <input
                            type="number"
                            min="0"
                            value={item.gst}
                            onChange={(e) => updateItem(index, 'gst', e.target.value)}
                            className="input-field w-full py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Photo</label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handlePhotoChange(index, e.target.files?.[0])}
                            className="w-full text-sm"
                          />
                        </div>
                        {item.photo && (
                          <div className="md:col-span-full flex items-center gap-3">
                            <img src={item.photo} alt="Item" className="h-16 w-16 rounded-xl object-cover border border-gray-200" />
                            <button type="button" onClick={() => updateItem(index, 'photo', '')} className="text-sm text-red-600 hover:text-red-800">Remove image</button>
                          </div>
                        )}
                        <button type="button" onClick={() => handleRemoveItem(index)} className="text-sm text-red-600 hover:text-red-800 mt-1 md:mt-6">
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">GST Mode</label>
                    <select value={formData.gstMode} onChange={(e) => setFormData({ ...formData, gstMode: e.target.value })} className="input-field w-full py-2 bg-white">
                      <option value="Auto">Auto (+5% GST)</option>
                      <option value="Manual">Manual</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Payment Status</label>
                    <select value={formData.paymentStatus} onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value })} className="input-field w-full py-2 bg-white">
                      <option value="Pending">Pending</option>
                      <option value="Partial">Partial</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <div className="flex items-center justify-between font-bold text-lg">
                    <span>Grand Total</span>
                    <span className="text-primary-600">₹{total.toFixed(2)}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Subtotal ₹{subtotal.toFixed(2)} · CGST ₹{cgst.toFixed(2)} · SGST ₹{sgst.toFixed(2)}</p>
                </div>

                <button type="submit" disabled={loading} className="w-full btn-primary py-3 font-bold text-lg">
                  {loading ? 'Saving...' : isEditing ? 'Update Challan' : 'Generate Challan'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {previewChallan && (
          <div className="fixed inset-0 bg-black/40 z-[70] flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-gray-500">Challan Preview</p>
                  <h2 className="text-2xl font-bold text-gray-900">{previewChallan.challanNumber}</h2>
                </div>
                <button onClick={() => setPreviewChallan(null)} className="rounded-full p-2 text-gray-600 hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Company</p>
                        <h3 className="text-xl font-bold text-gray-900">{previewChallan.party?.name || 'N/A'}</h3>
                        <p className="text-sm text-gray-600">{previewChallan.party?.ownerName ? `Owner: ${previewChallan.party.ownerName}` : 'Owner not set'}</p>
                        <p className="text-sm text-gray-600">{previewChallan.party?.phone || 'No phone set'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Date</p>
                        <p className="font-semibold text-gray-900">{new Date(previewChallan.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">Challan No.</p>
                        <p className="font-bold text-gray-900">{previewChallan.challanNumber}</p>
                      </div>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <div>
                          <p className="text-xs uppercase text-gray-500">Status</p>
                          <p className="font-bold text-gray-800">{previewChallan.deliveryStatus === 'completed' ? 'Completed' : 'Pending'}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase text-gray-500">Payment</p>
                          <p className="font-bold text-gray-800">{previewChallan.paymentStatus || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-3xl border border-gray-200 bg-gray-50 p-5">
                    <p className="text-sm text-gray-500">Summary</p>
                    <div className="mt-4 space-y-2 text-sm text-gray-700">
                      <p><span className="font-semibold text-gray-900">Items:</span> {previewChallan.items.length}</p>
                      <p><span className="font-semibold text-gray-900">CGST:</span> ₹{previewChallan.cgst?.toFixed(2) ?? '0.00'}</p>
                      <p><span className="font-semibold text-gray-900">SGST:</span> ₹{previewChallan.sgst?.toFixed(2) ?? '0.00'}</p>
                      <p><span className="font-semibold text-gray-900">Total:</span> ₹{previewChallan.total?.toFixed(2) ?? '0.00'}</p>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-3xl border border-gray-200 bg-white">
                  <table className="w-full text-left">
                    <thead className="bg-gray-100">
                      <tr className="text-sm text-gray-500 uppercase tracking-[0.15em]">
                        <th className="px-4 py-3">Item</th>
                        <th className="px-4 py-3">Qty</th>
                        <th className="px-4 py-3">Unit</th>
                        <th className="px-4 py-3">Rate</th>
                        <th className="px-4 py-3 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewChallan.items.map((item, idx) => {
                        const quantity = item.qty ?? item.quantity ?? 0;
                        return (
                          <tr key={idx} className="border-t border-gray-100 text-gray-800">
                            <td className="px-4 py-3 font-medium">{item.name}</td>
                            <td className="px-4 py-3">{quantity}</td>
                            <td className="px-4 py-3">{item.unit}</td>
                            <td className="px-4 py-3">₹{item.rate}</td>
                            <td className="px-4 py-3 text-right">₹{(quantity * item.rate).toFixed(2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="rounded-3xl border border-gray-200 bg-gray-50 p-5 text-sm text-gray-600">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="font-semibold text-gray-900">Company</p>
                      <p>{previewChallan.party?.name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Owner</p>
                      <p>{previewChallan.party?.ownerName || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 mt-4">
                    <div>
                      <p className="font-semibold text-gray-900">Mobile</p>
                      <p>{previewChallan.party?.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Status</p>
                      <p>{previewChallan.deliveryStatus === 'completed' ? 'Completed' : 'Pending'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
                <button onClick={() => downloadChallanPdf(previewChallan)} className="px-5 py-3 bg-primary-600 text-white rounded-2xl font-semibold hover:bg-primary-700 flex items-center gap-2">
                  <Download className="w-4 h-4" /> Download PDF
                </button>
                <button onClick={() => setPreviewChallan(null)} className="px-5 py-3 border border-gray-200 rounded-2xl text-gray-700 hover:bg-gray-100 font-semibold">
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
