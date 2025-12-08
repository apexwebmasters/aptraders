
import React, { useState, useEffect, useRef } from 'react';
import { db } from '../services/mockDb';
import { AppSettings } from '../types';
import { Save, Store, ShieldAlert, Trash2, Database, Download, Upload } from 'lucide-react';

export const Settings: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>({
    storeName: '',
    storeAddress: '',
    storePhone: '',
    storeGstin: '',
    defaultGstRate: 18
  });
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSettings(db.getSettings());
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    db.updateSettings(settings);
    setSuccessMsg("Settings updated successfully!");
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleReset = () => {
    if (confirm("DANGER: This will delete ALL sales, inventory changes, and custom data. Are you sure?")) {
        db.resetData();
    }
  };

  const handleBackup = () => {
      const data = db.getDatabaseDump();
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const dateStr = new Date().toISOString().slice(0,10);
      link.download = `ap_traders_backup_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setSuccessMsg("Backup Downloaded Successfully!");
      setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleRestoreClick = () => {
      fileInputRef.current?.click();
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const json = JSON.parse(event.target?.result as string);
              if (confirm("WARNING: This will overwrite ALL current data with the backup file. This cannot be undone. Proceed?")) {
                  db.restoreDatabase(json);
              }
          } catch (err) {
              alert("Invalid Backup File Format");
          }
      };
      reader.readAsText(file);
      e.target.value = ''; 
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Settings</h2>
           <p className="text-slate-500">Manage store details and application configuration</p>
        </div>
      </div>

      {successMsg && (
        <div className="bg-green-100 text-green-700 p-4 rounded-lg font-medium border border-green-200">
            {successMsg}
        </div>
      )}

      {/* Store Profile Section */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b bg-slate-50 flex items-center gap-2">
            <Store className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-800">Store Profile</h3>
        </div>
        <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Store Name</label>
                    <input 
                        type="text" 
                        name="storeName"
                        value={settings.storeName}
                        onChange={handleChange}
                        className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Phone Number</label>
                    <input 
                        type="text" 
                        name="storePhone"
                        value={settings.storePhone}
                        onChange={handleChange}
                        className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-1">Store Address</label>
                    <textarea 
                        name="storeAddress"
                        value={settings.storeAddress}
                        onChange={handleChange}
                        rows={2}
                        className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">GSTIN (Optional)</label>
                    <input 
                        type="text" 
                        name="storeGstin"
                        value={settings.storeGstin}
                        onChange={handleChange}
                        placeholder="GSTIN Number"
                        className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                 <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Default GST Rate (%)</label>
                    <input 
                        type="number" 
                        name="defaultGstRate"
                        value={settings.defaultGstRate}
                        onChange={handleChange}
                        className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
            </div>

            <div className="pt-4 flex justify-end">
                <button 
                    onClick={handleSave}
                    className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-sm"
                >
                    <Save className="w-5 h-5" />
                    Save Changes
                </button>
            </div>
        </div>
      </div>

      {/* Data Management (Backup/Restore) */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b bg-slate-50 flex items-center gap-2">
            <Database className="w-5 h-5 text-orange-600" />
            <h3 className="font-bold text-slate-800">Data Management</h3>
        </div>
        <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 border border-blue-100 bg-blue-50 rounded-lg">
                    <h4 className="font-bold text-blue-900 mb-1">Backup Data</h4>
                    <p className="text-xs text-blue-700 mb-4">Download a copy of your entire database (products, sales, customers, etc.) to your computer.</p>
                    <button 
                        onClick={handleBackup}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white font-bold rounded hover:bg-blue-700"
                    >
                        <Download className="w-4 h-4" /> Download Backup
                    </button>
                </div>
                <div className="p-4 border border-orange-100 bg-orange-50 rounded-lg">
                    <h4 className="font-bold text-orange-900 mb-1">Restore Data</h4>
                    <p className="text-xs text-orange-800 mb-4">Upload a previously downloaded backup file to restore your system data.</p>
                    <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleRestoreFile} />
                    <button 
                        onClick={handleRestoreClick}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-orange-600 text-white font-bold rounded hover:bg-orange-700"
                    >
                        <Upload className="w-4 h-4" /> Restore from Backup
                    </button>
                </div>
            </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-xl shadow-sm border border-red-200 overflow-hidden">
        <div className="p-4 border-b bg-red-50 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            <h3 className="font-bold text-red-800">Danger Zone</h3>
        </div>
        <div className="p-6 flex items-center justify-between">
            <div>
                <h4 className="font-bold text-slate-800">Reset Application Data</h4>
                <p className="text-sm text-slate-500">This will permanently delete all sales, customers, and inventory changes.</p>
            </div>
            <button 
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 border border-red-300 text-red-600 font-bold rounded-lg hover:bg-red-50"
            >
                <Trash2 className="w-5 h-5" />
                Reset Database
            </button>
        </div>
      </div>
    </div>
  );
};
