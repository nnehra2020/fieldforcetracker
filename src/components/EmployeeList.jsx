import React from 'react';
import { Button } from "@/components/ui/button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { User, Mail, Phone, MapPin, Building2, Calendar, Edit, Trash2 } from "lucide-react";
import { format } from 'date-fns';

export default function EmployeeList({ employees, onEditEmployee, onDeleteEmployee }) {

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-700 border-red-200';
      case 'sales_manager': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'team_lead': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-green-100 text-green-700 border-green-200';
    }
  };

  const formatRole = (role) => {
    return role.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <div className="space-y-4">
      {employees.length === 0 ? (
        <div className="text-center py-8">
          <User className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-medium text-gray-900 mb-2">No employees found</h3>
          <p className="text-gray-500">Add your first employee to get started</p>
        </div>
      ) : (
        employees.map(employee => (
          <Card key={employee.id} className="p-4 hover:shadow-md transition-all duration-200">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-blue-600 font-semibold flex-shrink-0">
                  {employee.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                    <h4 className="font-semibold text-slate-900 truncate">{employee.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${getRoleColor(employee.role)}`}>
                        {formatRole(employee.role)}
                      </span>
                      {employee.employee_id && (
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium whitespace-nowrap">
                          {employee.employee_id}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                    <div className="flex items-center gap-1 min-w-0">
                      <Mail className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{employee.email}</span>
                    </div>
                    
                    {employee.phone && (
                      <div className="flex items-center gap-1">
                        <Phone className="w-3 h-3 flex-shrink-0" />
                        <span className="whitespace-nowrap">{employee.phone}</span>
                      </div>
                    )}
                    
                    {employee.territory && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{employee.territory}</span>
                      </div>
                    )}
                  </div>
                  
                  {(employee.department || employee.joining_date || employee.designation) && (
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 mt-1">
                      {employee.department && (
                        <div className="flex items-center gap-1">
                          <Building2 className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{employee.department}</span>
                        </div>
                      )}
                      
                      {employee.joining_date && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 flex-shrink-0" />
                          <span className="whitespace-nowrap">Joined {format(new Date(employee.joining_date), 'MMM yyyy')}</span>
                        </div>
                      )}
                      
                      {employee.designation && (
                        <span className="text-slate-500 truncate">{employee.designation}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    employee.status === 'active' ? 'bg-green-400' : 
                    employee.status === 'pending' ? 'bg-yellow-400' : 'bg-gray-400'
                  }`} />
                  <span className="text-xs text-slate-500 capitalize">
                    {employee.status || 'Active'}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEditEmployee?.(employee)}
                    className="text-slate-400 hover:text-blue-600"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  
                  {employee.role !== 'admin' && employee.status !== 'pending' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeleteEmployee?.(employee)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}