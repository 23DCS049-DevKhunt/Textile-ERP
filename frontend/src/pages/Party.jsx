import { useState, useEffect } from 'react';
import { Search, User, FileText, PlusCircle, Info, Trash2 } from 'lucide-react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function Party() {
  const [parties, setParties] = useState([]);
  const [selectedParty, setSelectedParty] = useState(null);
  const [challans, setChallans] = useState([]);
  const [selectedChallan, setSelectedChallan] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newParty, setNewParty] = useState({ name: '', ownerName: '', phone: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchParties();
  }, []);

  const fetchParties = async () => {
    try {
      const res = await axios.get(`${API_URL}/contacts`, { params: { type: 'party' } });
      setParties(res.data);
    } catch (err) {
      console.error('Error fetching parties:', err);
    }
  };

  const fetchChallans = async (partyId) => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/challans`, { params: { party: partyId } });
      setChallans(res.data);
    } catch (err) {
      console.error('Error fetching challans for party:', err);
      setChallans([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchChallanDetails = async (challanId) => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/challans/${challanId}`);
      setSelectedChallan(res.data);
    } catch (err) {
      console.error('Error fetching challan details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectParty = (party) => {
    setSelectedParty(party);
    setSelectedChallan(null);
    fetchChallans(party._id);
  };

  const handleSelectChallan = (challanId) => {
    fetchChallanDetails(challanId);
  };

  const handleCreateParty = async (e) => {
    e.preventDefault();
    if (!newParty.name.trim()) {
      setError('Company name is required.');
      return;
    }

    try {
      setCreating(true);
      setError('');
      const res = await axios.post(`${API_URL}/contacts`, {
        ...newParty,
        type: 'party'
      });
      setNewParty({ name: '', ownerName: '', phone: '' });
      setShowAddForm(false);
      setParties((prev) => [res.data, ...prev]);
      handleSelectParty(res.data);
    } catch (err) {
      console.error('Error creating party:', err);
      setError(err.response?.data?.error || 'Unable to create party.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteParty = async (party) => {
    try {
      const res = await axios.get(`${API_URL}/challans`, { params: { party: party._id } });
      const partyChallans = res.data;
      const hasPending = partyChallans.some((item) => item.deliveryStatus !== 'completed');
      if (hasPending) {
        return alert('This party has pending challans and cannot be deleted.');
      }

      if (!confirm(`Delete ${party.name}? This will remove the party record but leave challan data unchanged.`)) {
        return;
      }

      await axios.delete(`${API_URL}/contacts/${party._id}`);
      setParties((prev) => prev.filter((p) => p._id !== party._id));
      if (selectedParty?._id === party._id) {
        setSelectedParty(null);
        setChallans([]);
        setSelectedChallan(null);
      }
    } catch (err) {
      console.error('Error deleting party:', err);
      alert('Unable to delete party.');
    }
  };

  const filteredParties = parties.filter((party) => {
    const term = search.toLowerCase();
    return (
      party.name.toLowerCase().includes(term) ||
      (party.ownerName || '').toLowerCase().includes(term) ||
      (party.phone || '').toLowerCase().includes(term)
    );
  });

  const pendingChallans = challans.filter((item) => item.deliveryStatus !== 'completed');

  return (
    <div className="space-y-6 relative pb-10">
      <div className="flex flex-col gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-20 z-20 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <User className="w-6 h-6 text-primary-600" />
            Party Directory
          </h1>
          <p className="text-sm text-gray-500 mt-1">Add parties, inspect party details, and view challans by party.</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-800">Add New Party</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="rounded-2xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700"
              >
                {showAddForm ? 'Hide Form' : 'Add Party'}
              </button>
            </div>

            {showAddForm && (
              <form className="space-y-3" onSubmit={handleCreateParty}>
                <div>
                  <label className="block text-sm text-gray-600">Company Name</label>
                  <input
                    value={newParty.name}
                    onChange={(e) => setNewParty((prev) => ({ ...prev, name: e.target.value }))}
                    className="input-field mt-1 w-full"
                    placeholder="Company name"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600">Owner Name</label>
                  <input
                    value={newParty.ownerName}
                    onChange={(e) => setNewParty((prev) => ({ ...prev, ownerName: e.target.value }))}
                    className="input-field mt-1 w-full"
                    placeholder="Owner name"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600">Mobile</label>
                  <input
                    value={newParty.phone}
                    onChange={(e) => setNewParty((prev) => ({ ...prev, phone: e.target.value }))}
                    className="input-field mt-1 w-full"
                    placeholder="Mobile number"
                  />
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={creating}
                    className="inline-flex items-center justify-center rounded-2xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:bg-primary-300"
                  >
                    {creating ? 'Creating...' : 'Save Party'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="inline-flex items-center justify-center rounded-2xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>

          <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-4">
              <Search className="w-4 h-4 text-gray-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company, owner, or mobile"
                className="input-field w-full py-2"
              />
            </div>

            <div className="space-y-3 max-h-[calc(100vh-260px)] overflow-y-auto pr-1">
              {filteredParties.map((party) => (
                <div
                  key={party._id}
                  onClick={() => handleSelectParty(party)}
                  className={`w-full rounded-2xl border p-4 transition ${selectedParty?._id === party._id ? 'border-primary-600 bg-primary-50' : 'border-gray-200 bg-white hover:bg-gray-50'} cursor-pointer`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-800">{party.name}</p>
                      <p className="text-sm text-gray-500">{party.ownerName || 'Owner not set'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">{party.phone || 'No mobile'}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteParty(party);
                        }}
                        className="rounded-full p-2 text-red-600 hover:bg-red-50"
                        title={`Delete ${party.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {filteredParties.length === 0 && (
                <div className="p-4 text-center text-gray-400">No parties found.</div>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-4">
          {!selectedParty ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-full flex flex-col items-center justify-center text-center text-gray-500">
              <User className="w-12 h-12 mb-3 text-gray-400" />
              <p className="font-semibold text-gray-800">Select a party to view details</p>
              <p className="text-sm mt-2">Click any company on the left to see all challans created for that party.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-gray-500">
                    <Info className="w-4 h-4" />
                    <span>Party Details</span>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedParty.name}</h2>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Owner:</span> {selectedParty.ownerName || 'N/A'}</p>
                    <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Mobile:</span> {selectedParty.phone || 'N/A'}</p>
                    <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Challans:</span> {challans.length}</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                <div className="space-y-4">
                  <div className="rounded-2xl border border-gray-200 bg-white p-5">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-500">Pending challans</p>
                        <h3 className="text-xl font-semibold text-gray-800">{pendingChallans.length}</h3>
                      </div>
                    </div>
                    {pendingChallans.length === 0 ? (
                      <p className="text-sm text-gray-500">No pending challans for this party.</p>
                    ) : (
                      <div className="space-y-3">
                        {pendingChallans.map((challan) => (
                          <button
                            key={challan._id}
                            type="button"
                            onClick={() => handleSelectChallan(challan._id)}
                            className="w-full rounded-2xl border border-gray-200 p-3 text-left transition hover:border-primary-600 hover:bg-primary-50"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="font-medium text-gray-800">{challan.challanNumber}</p>
                                <p className="text-sm text-gray-500">{new Date(challan.date).toLocaleDateString()}</p>
                              </div>
                              <span className="text-xs font-semibold uppercase tracking-[0.15em] text-orange-700">Pending</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-gray-200 bg-white p-5">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-500">All challans</p>
                        <h3 className="text-xl font-semibold text-gray-800">{challans.length}</h3>
                      </div>
                    </div>

                    {loading ? (
                      <div className="p-8 text-center text-gray-500">Loading challans...</div>
                    ) : challans.length === 0 ? (
                      <div className="p-8 text-center text-gray-400">No challans found for this party yet.</div>
                    ) : (
                      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-gray-50">
                        <table className="w-full text-left">
                          <thead className="bg-gray-100">
                            <tr className="text-sm text-gray-500 uppercase tracking-wider">
                              <th className="px-4 py-3">Challan No</th>
                              <th className="px-4 py-3">Date</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {challans.map((challan) => (
                              <tr
                                key={challan._id}
                                className="border-b last:border-b-0 hover:bg-gray-50 cursor-pointer"
                                onClick={() => handleSelectChallan(challan._id)}
                              >
                                <td className="px-4 py-4 font-medium text-gray-800">{challan.challanNumber}</td>
                                <td className="px-4 py-4 text-gray-600">{new Date(challan.date).toLocaleDateString()}</td>
                                <td className="px-4 py-4">
                                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${challan.deliveryStatus === 'completed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                    {challan.deliveryStatus === 'completed' ? 'Completed' : 'Pending'}
                                  </span>
                                </td>
                                <td className="px-4 py-4 text-right font-semibold text-gray-800">₹{challan.total}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-primary-600" />
                    <h3 className="text-lg font-semibold text-gray-800">Challan details</h3>
                  </div>
                  {!selectedChallan ? (
                    <div className="text-sm text-gray-500">Click a challan row to load full details here.</div>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-2xl bg-gray-50 p-4">
                        <div className="flex flex-col gap-2">
                          <div className="text-sm text-gray-500 uppercase tracking-[0.15em]">{selectedChallan.challanNumber}</div>
                          <p className="text-xl font-semibold text-gray-900">{new Date(selectedChallan.date).toLocaleDateString()}</p>
                          <div className="grid gap-2 sm:grid-cols-2">
                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Status:</span> {selectedChallan.deliveryStatus === 'completed' ? 'Completed' : 'Pending'}</p>
                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Payment:</span> {selectedChallan.paymentStatus || 'N/A'}</p>
                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Party:</span> {selectedChallan.party?.name || 'N/A'}</p>
                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Total:</span> ₹{selectedChallan.total}</p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-800 mb-2">Items</p>
                        <div className="space-y-2">
                          {selectedChallan.items?.map((item, index) => (
                            <div key={index} className="rounded-2xl border border-gray-200 p-3">
                              <p className="font-medium text-gray-800">{item.name || 'Unnamed item'}</p>
                              <p className="text-sm text-gray-600">Qty: {item.quantity} | Rate: ₹{item.rate}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                        <p><span className="font-semibold text-gray-800">CGST:</span> ₹{selectedChallan.cgst || 0}</p>
                        <p><span className="font-semibold text-gray-800">SGST:</span> ₹{selectedChallan.sgst || 0}</p>
                        <p><span className="font-semibold text-gray-800">IGST:</span> ₹{selectedChallan.igst || 0}</p>
                        <p><span className="font-semibold text-gray-800">Grand Total:</span> ₹{selectedChallan.total || 0}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
