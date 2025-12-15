import React, { useState, useEffect } from 'react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { Users, UserPlus, Home } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { useNavigate } from 'react-router-dom';
import LogoutButton from "@/components/LogoutButton.jsx";
import AddEmployee from '../components/AddEmployee.jsx';
import EditEmployee from '../components/EditEmployee.jsx';
import EmployeeList from '../components/EmployeeList.jsx';

export default function EmployeeManagement() {
  const { getAllUsers, deleteEmployee } = useSupabase();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const data = await getAllUsers();
      setEmployees(data || []);
    } catch (error) {
      console.error('Error loading employees:', error);
      setEmployees([]);
    }
    setLoading(false);
  };

  const activeEmployees = employees.filter(e => e.role !== 'admin' && e.is_active !== false).length;
  const totalEmployees = employees.length;

  const handleDeleteEmployee = async (employee) => {
    if (window.confirm(`Are you sure you want to delete ${employee.name}?`)) {
      try {
        await deleteEmployee(employee.id);
        await loadEmployees();
      } catch (error) {
        console.error('Error deleting employee:', error);
        alert('Failed to delete employee');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Users className="w-8 h-8 text-blue-600 animate-pulse" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Loading Employee Management</h2>
          <p className="text-slate-500 mb-6">Fetching employee records...</p>
          <div className="flex items-center justify-center gap-1">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-16">
          <div className="flex items-center gap-3 mb-6">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/admin-home')}
              className="text-white hover:bg-white/10 transition-colors duration-200"
            >
              <Home className="w-4 h-4" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-semibold text-white">Employee Management</h1>
              <p className="text-sm text-white/70">Manage your field force team</p>
            </div>
            <LogoutButton 
              variant="outline" 
              size="sm" 
              className="border-white/30 text-white hover:bg-white/10"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-12 pb-12 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
          <Card className="bg-white/80 backdrop-blur-sm p-6 shadow-lg border border-slate-200/50 rounded-2xl hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600 font-medium">Total Employees</p>
                <p className="text-2xl font-bold text-slate-900">{totalEmployees}</p>
              </div>
            </div>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm p-6 shadow-lg border border-slate-200/50 rounded-2xl hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600 font-medium">Active Employees</p>
                <p className="text-2xl font-bold text-slate-900">{activeEmployees}</p>
              </div>
            </div>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm p-6 shadow-lg border border-slate-200/50 rounded-2xl hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-center">
              <Button
                onClick={() => setShowAddEmployee(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-all duration-200 transform hover:scale-105"
              >
                <UserPlus className="w-5 h-5 mr-2" />
                Add Employee
              </Button>
            </div>
          </Card>
        </div>

        {/* Employee List */}
        <Card className="bg-white/80 backdrop-blur-sm p-6 shadow-lg border border-slate-200/50 rounded-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">All Employees</h3>
              <p className="text-sm text-slate-600">Manage employee records and access</p>
            </div>
          </div>

          <div className="animate-slide-up">
            <EmployeeList 
              employees={employees}
              onEditEmployee={(employee) => {
                setEditingEmployee(employee);
              }}
              onDeleteEmployee={handleDeleteEmployee}
            />
          </div>
        </Card>
      </div>

      {/* Add Employee Modal */}
      {showAddEmployee && (
        <AddEmployee
          onClose={() => setShowAddEmployee(false)}
          onEmployeeAdded={() => {
            loadEmployees();
          }}
        />
      )}

      {/* Edit Employee Modal */}
      {editingEmployee && (
        <EditEmployee
          employee={editingEmployee}
          onClose={() => setEditingEmployee(null)}
          onEmployeeUpdated={() => {
            loadEmployees();
            setEditingEmployee(null);
          }}
        />
      )}
    </div>
  );
}