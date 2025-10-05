'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, Settings, Calendar, Search, Filter, Eye, Trash2, 
  Download, CheckCircle, XCircle, Clock, Plus, Save 
} from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface Registration {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  classType: string;
  classDate: string;
  skillLevel: string;
  timeSlot: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  paymentStatus: 'unpaid' | 'partial' | 'full';
  totalFee: number;
  depositAmount: number;
  amountPaid: number;
  createdAt: string;
}

interface Settings {
  _id?: string;
  braidingClass: {
    totalFee: number;
    depositAmount: number;
    availableDates: string[];
    classCapacity: number;
    duration: string;
  };
  wigClass: {
    fullPackage: {
      totalFee: number;
      depositAmount: number;
      duration: string;
    };
    installationOnly: {
      totalFee: number;
      depositAmount: number;
      duration: string;
    };
    availableDates: string[];
    classCapacity: number;
  };
  location: string;
  contactInfo: {
    phone: string;
    email: string;
  };
}

export default function AcademyClassAdmin() {
  const [activeTab, setActiveTab] = useState<'registrations' | 'settings'>('registrations');
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPayment, setFilterPayment] = useState<string>('all');
  const [filterClassType, setFilterClassType] = useState<string>('all');
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [saving, setSaving] = useState(false);

  // Settings form states
  const [newBraidingDate, setNewBraidingDate] = useState<Date | null>(null);
  const [newWigDate, setNewWigDate] = useState<Date | null>(null);

  useEffect(() => {
    fetchRegistrations();
    fetchSettings();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await fetch('/api/academy-class');
      if (response.ok) {
        const data = await response.json();
        setRegistrations(data);
      }
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/academy-class/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleDeleteRegistration = async (id: string) => {
    if (!confirm('Are you sure you want to delete this registration?')) return;

    try {
      const response = await fetch(`/api/academy-class?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setRegistrations(prev => prev.filter(r => r._id !== id));
        setShowDetailModal(false);
        alert('Registration deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting registration:', error);
      alert('Failed to delete registration');
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const response = await fetch('/api/academy-class', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });

      if (response.ok) {
        const updated = await response.json();
        setRegistrations(prev => prev.map(r => r._id === id ? updated : r));
        if (selectedRegistration?._id === id) {
          setSelectedRegistration(updated);
        }
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleUpdatePayment = async (id: string, amountPaid: number) => {
    try {
      const response = await fetch('/api/academy-class', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, amountPaid }),
      });

      if (response.ok) {
        const updated = await response.json();
        setRegistrations(prev => prev.map(r => r._id === id ? updated : r));
        if (selectedRegistration?._id === id) {
          setSelectedRegistration(updated);
        }
      }
    } catch (error) {
      console.error('Error updating payment:', error);
    }
  };

  const handleSaveSettings = async () => {
    if (!settings) return;

    setSaving(true);
    try {
      const response = await fetch('/api/academy-class/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        alert('Settings saved successfully');
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const addBraidingDate = () => {
    if (!newBraidingDate || !settings) return;
    
    setSettings({
      ...settings,
      braidingClass: {
        ...settings.braidingClass,
        availableDates: [...settings.braidingClass.availableDates, newBraidingDate.toISOString()]
      }
    });
    setNewBraidingDate(null);
  };

  const removeBraidingDate = (index: number) => {
    if (!settings) return;
    
    setSettings({
      ...settings,
      braidingClass: {
        ...settings.braidingClass,
        availableDates: settings.braidingClass.availableDates.filter((_, i) => i !== index)
      }
    });
  };

  const addWigDate = () => {
    if (!newWigDate || !settings) return;
    
    setSettings({
      ...settings,
      wigClass: {
        ...settings.wigClass,
        availableDates: [...settings.wigClass.availableDates, newWigDate.toISOString()]
      }
    });
    setNewWigDate(null);
  };

  const removeWigDate = (index: number) => {
    if (!settings) return;
    
    setSettings({
      ...settings,
      wigClass: {
        ...settings.wigClass,
        availableDates: settings.wigClass.availableDates.filter((_, i) => i !== index)
      }
    });
  };

  const exportToCSV = () => {
    const headers = [
      'Name', 'Email', 'Phone', 'Class Type', 'Class Date', 'Skill Level', 
      'Time Slot', 'Status', 'Payment Status', 'Total Fee', 'Amount Paid', 'Registration Date'
    ];

    const rows = filteredRegistrations.map(r => [
      `${r.firstName} ${r.lastName}`,
      r.email,
      r.phoneNumber,
      r.classType,
      new Date(r.classDate).toLocaleDateString(),
      r.skillLevel,
      r.timeSlot,
      r.status,
      r.paymentStatus,
      r.totalFee,
      r.amountPaid,
      new Date(r.createdAt).toLocaleDateString()
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `academy-registrations-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const filteredRegistrations = registrations.filter(reg => {
    const matchesSearch = 
      reg.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.phoneNumber.includes(searchTerm);

    const matchesStatus = filterStatus === 'all' || reg.status === filterStatus;
    const matchesPayment = filterPayment === 'all' || reg.paymentStatus === filterPayment;
    const matchesClassType = filterClassType === 'all' || reg.classType === filterClassType;

    return matchesSearch && matchesStatus && matchesPayment && matchesClassType;
  });

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return styles[status as keyof typeof styles] || styles.pending;
  };

  const getPaymentBadge = (status: string) => {
    const styles = {
      unpaid: 'bg-red-100 text-red-800',
      partial: 'bg-orange-100 text-orange-800',
      full: 'bg-green-100 text-green-800'
    };
    return styles[status as keyof typeof styles] || styles.unpaid;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Academy Class Management</h1>
        <p className="text-gray-600">Manage student registrations and class settings</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6 border-b">
        <button
          onClick={() => setActiveTab('registrations')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'registrations'
              ? 'border-b-2 border-pink-600 text-pink-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <Users className="inline mr-2" size={20} />
          Registrations ({registrations.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'settings'
              ? 'border-b-2 border-pink-600 text-pink-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <Settings className="inline mr-2" size={20} />
          Settings & Dates
        </button>
      </div>

      {/* Registrations Tab */}
      {activeTab === 'registrations' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search by name, email, or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>

              <select
                value={filterClassType}
                onChange={(e) => setFilterClassType(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
              >
                <option value="all">All Classes</option>
                <option value="Braiding Class">Braiding Class</option>
                <option value="Wig Making & Installation Class">Wig Class</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <select
                value={filterPayment}
                onChange={(e) => setFilterPayment(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
              >
                <option value="all">All Payments</option>
                <option value="unpaid">Unpaid</option>
                <option value="partial">Partial</option>
                <option value="full">Full</option>
              </select>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={exportToCSV}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Download size={20} className="mr-2" />
                Export to CSV
              </button>
            </div>
          </div>

          {/* Registrations Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Class Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Class Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Payment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRegistrations.map((reg) => (
                    <tr key={reg._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="font-medium text-gray-900">
                            {reg.firstName} {reg.lastName}
                          </div>
                          <div className="text-sm text-gray-500">{reg.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {reg.classType}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(reg.classDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(reg.status)}`}>
                          {reg.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getPaymentBadge(reg.paymentStatus)}`}>
                          {reg.paymentStatus}
                        </span>
                        <div className="text-xs text-gray-500 mt-1">
                          GHC {reg.amountPaid} / {reg.totalFee}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => {
                            setSelectedRegistration(reg);
                            setShowDetailModal(true);
                          }}
                          className="text-pink-600 hover:text-pink-900 mr-3"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteRegistration(reg._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredRegistrations.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                No registrations found
              </div>
            )}
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && settings && (
        <div className="space-y-6">
          {/* Braiding Class Settings */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Braiding Class Settings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Fee (GHC)
                </label>
                <input
                  type="number"
                  value={settings.braidingClass.totalFee}
                  onChange={(e) => setSettings({
                    ...settings,
                    braidingClass: { ...settings.braidingClass, totalFee: Number(e.target.value) }
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deposit Amount (GHC)
                </label>
                <input
                  type="number"
                  value={settings.braidingClass.depositAmount}
                  onChange={(e) => setSettings({
                    ...settings,
                    braidingClass: { ...settings.braidingClass, depositAmount: Number(e.target.value) }
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class Capacity
                </label>
                <input
                  type="number"
                  value={settings.braidingClass.classCapacity}
                  onChange={(e) => setSettings({
                    ...settings,
                    braidingClass: { ...settings.braidingClass, classCapacity: Number(e.target.value) }
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available Dates
              </label>
              <div className="flex gap-2 mb-4">
                <DatePicker
                  selected={newBraidingDate}
                  onChange={(date) => setNewBraidingDate(date)}
                  minDate={new Date()}
                  dateFormat="MM/dd/yyyy"
                  placeholderText="Select a date"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                />
                <button
                  onClick={addBraidingDate}
                  className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700"
                >
                  <Plus size={20} />
                </button>
              </div>

              <div className="space-y-2">
                {settings.braidingClass.availableDates.map((date, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded">
                    <span>{new Date(date).toLocaleDateString()}</span>
                    <button
                      onClick={() => removeBraidingDate(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <XCircle size={20} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Wig Class Settings */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Wig Making & Installation Class Settings</h2>
            
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Full Package</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Fee (GHC)
                  </label>
                  <input
                    type="number"
                    value={settings.wigClass.fullPackage.totalFee}
                    onChange={(e) => setSettings({
                      ...settings,
                      wigClass: {
                        ...settings.wigClass,
                        fullPackage: { ...settings.wigClass.fullPackage, totalFee: Number(e.target.value) }
                      }
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deposit Amount (GHC)
                  </label>
                  <input
                    type="number"
                    value={settings.wigClass.fullPackage.depositAmount}
                    onChange={(e) => setSettings({
                      ...settings,
                      wigClass: {
                        ...settings.wigClass,
                        fullPackage: { ...settings.wigClass.fullPackage, depositAmount: Number(e.target.value) }
                      }
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Installation Only</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Fee (GHC)
                  </label>
                  <input
                    type="number"
                    value={settings.wigClass.installationOnly.totalFee}
                    onChange={(e) => setSettings({
                      ...settings,
                      wigClass: {
                        ...settings.wigClass,
                        installationOnly: { ...settings.wigClass.installationOnly, totalFee: Number(e.target.value) }
                      }
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deposit Amount (GHC)
                  </label>
                  <input
                    type="number"
                    value={settings.wigClass.installationOnly.depositAmount}
                    onChange={(e) => setSettings({
                      ...settings,
                      wigClass: {
                        ...settings.wigClass,
                        installationOnly: { ...settings.wigClass.installationOnly, depositAmount: Number(e.target.value) }
                      }
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Class Capacity
              </label>
              <input
                type="number"
                value={settings.wigClass.classCapacity}
                onChange={(e) => setSettings({
                  ...settings,
                  wigClass: { ...settings.wigClass, classCapacity: Number(e.target.value) }
                })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available Dates
              </label>
              <div className="flex gap-2 mb-4">
                <DatePicker
                  selected={newWigDate}
                  onChange={(date) => setNewWigDate(date)}
                  minDate={new Date()}
                  dateFormat="MM/dd/yyyy"
                  placeholderText="Select a date"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                />
                <button
                  onClick={addWigDate}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  <Plus size={20} />
                </button>
              </div>

              <div className="space-y-2">
                {settings.wigClass.availableDates.map((date, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded">
                    <span>{new Date(date).toLocaleDateString()}</span>
                    <button
                      onClick={() => removeWigDate(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <XCircle size={20} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSaveSettings}
              disabled={saving}
              className="flex items-center px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 
                       disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <Save size={20} className="mr-2" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedRegistration && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Registration Details</h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle size={24} />
              </button>
            </div>

            <div className="space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Personal Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Name:</span>
                    <p className="font-medium">{selectedRegistration.firstName} {selectedRegistration.lastName}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Email:</span>
                    <p className="font-medium">{selectedRegistration.email}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Phone:</span>
                    <p className="font-medium">{selectedRegistration.phoneNumber}</p>
                  </div>
                </div>
              </div>

              {/* Class Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Class Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Class Type:</span>
                    <p className="font-medium">{selectedRegistration.classType}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Class Date:</span>
                    <p className="font-medium">{new Date(selectedRegistration.classDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Skill Level:</span>
                    <p className="font-medium">{selectedRegistration.skillLevel}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Time Slot:</span>
                    <p className="font-medium">{selectedRegistration.timeSlot}</p>
                  </div>
                </div>
              </div>

              {/* Status Management */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Status Management</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Registration Status</label>
                    <select
                      value={selectedRegistration.status}
                      onChange={(e) => handleUpdateStatus(selectedRegistration._id, e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Amount Paid (GHC)</label>
                    <input
                      type="number"
                      value={selectedRegistration.amountPaid}
                      onChange={(e) => handleUpdatePayment(selectedRegistration._id, Number(e.target.value))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Total: GHC {selectedRegistration.totalFee} | 
                      Deposit: GHC {selectedRegistration.depositAmount}
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-4 pt-4 border-t">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  onClick={() => handleDeleteRegistration(selectedRegistration._id)}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Delete Registration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

