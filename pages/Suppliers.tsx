
import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { Supplier } from '../types';
import { Truck, Plus, Search, Phone, MapPin, X, Save } from 'lucide-react';

export const Suppliers: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSupplier, setNewSupplier] = useState({ name: '', contact_person: '', phone: '', address: '', gstin: '' });

  useEffect(() => {
    setSuppliers(db.getSuppliers());
  }, []);

  const handleAddSupplier = () => {
      if (!newSupplier.name || !newSupplier.phone) {
          alert("Name and Phone are required");
          return;
      }
      db.createSupplier(newSupplier);
      setSuppliers(db.getSuppliers());
      setIsModalOpen(false);
      setNewSupplier({ name: '', contact_person: '', phone: '', address: '', gstin: '' });
  };

  const filtered = suppliers.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
               <Truck className="w-6 h-6 text-blue-600"/> Supplier Management
           </h2>
           <p className="text-slate-500 text-sm">Manage distributors and accounts payable</p>
        </div>
        <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold flex items-center shadow hover:bg-blue-700"
        >
            <Plus className="w-5 h-5 mr-2" /> Add Supplier
        </button>
      </div>

      <div className="flex items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
         <Search className="text-slate-400 w-5 h-5 mr-3" />
         <input 
            type="text" 
            placeholder="Search Suppliers..." 
            className="flex-1 outline-none text-slate-700"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
         />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(supplier => (
              <div key={supplier.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition">
                  <div className="flex justify-between items-start mb-4">
                      <div>
                          <h3 className="font-bold text-lg text-slate-800">{supplier.name}</h3>
                          <p className="text-sm text-slate-500">{supplier.contact_person}</p>
                      </div>
                      <div className={`px-2 py-1 text-xs font-bold rounded ${supplier.balance_payable > 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                          {supplier.balance_payable > 0 ? 'Due' : 'Clear'}
                      </div>
                  </div>
                  
                  <div className="space-y-2 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-slate-400" /> {supplier.phone}
                      </div>
                      <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-slate-400" /> {supplier.address || 'No Address'}
                      </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                      <div className="text-xs text-slate-500 font-bold uppercase">Payable Balance</div>
                      <div className="text-lg font-bold text-slate-800">₹{supplier.balance_payable.toLocaleString()}</div>
                  </div>
              </div>
          ))}
      </div>

      {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
                  <div className="p-5 border-b bg-slate-50 rounded-t-xl flex justify-between items-center">
                      <h3 className="text-lg font-bold text-slate-800">Add New Supplier</h3>
                      <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 text-slate-400"/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <input type="text" placeholder="Distributor/Company Name *" className="w-full border rounded p-2.5" value={newSupplier.name} onChange={e => setNewSupplier({...newSupplier, name: e.target.value})} />
                      <input type="text" placeholder="Contact Person" className="w-full border rounded p-2.5" value={newSupplier.contact_person} onChange={e => setNewSupplier({...newSupplier, contact_person: e.target.value})} />
                      <input type="text" placeholder="Phone Number *" className="w-full border rounded p-2.5" value={newSupplier.phone} onChange={e => setNewSupplier({...newSupplier, phone: e.target.value})} />
                      <input type="text" placeholder="GSTIN (Optional)" className="w-full border rounded p-2.5" value={newSupplier.gstin} onChange={e => setNewSupplier({...newSupplier, gstin: e.target.value})} />
                      <input type="text" placeholder="Address" className="w-full border rounded p-2.5" value={newSupplier.address} onChange={e => setNewSupplier({...newSupplier, address: e.target.value})} />
                  </div>
                  <div className="p-5 border-t flex justify-end gap-3">
                      <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
                      <button onClick={handleAddSupplier} className="px-6 py-2 bg-blue-600 text-white font-bold rounded shadow hover:bg-blue-700">Save Supplier</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
