import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [visits, setVisits] = useState([]);
  const [customers] = useState([
    { 
      id: '1', 
      name: 'Tata Motors - Pune Plant', 
      address: 'Pimpri-Chinchwad, Pune, Maharashtra', 
      phone: '+91 98765 43210',
      type: 'Manufacturing',
      location: { latitude: 18.6298, longitude: 73.7997 }
    },
    { 
      id: '2', 
      name: 'Mahindra & Mahindra - Chennai', 
      address: 'Sriperumbudur, Chennai, Tamil Nadu', 
      phone: '+91 87654 32109',
      type: 'Assembly Plant',
      location: { latitude: 12.9716, longitude: 80.2911 }
    },
    { 
      id: '3', 
      name: 'Bajaj Auto - Aurangabad', 
      address: 'Waluj MIDC, Aurangabad, Maharashtra', 
      phone: '+91 76543 21098',
      type: 'Manufacturing',
      location: { latitude: 19.8762, longitude: 75.3433 }
    },
    { 
      id: '4', 
      name: 'Hero MotoCorp - Gurgaon', 
      address: 'Sector 26, Gurgaon, Haryana', 
      phone: '+91 98765 11111',
      type: 'R&D Center',
      location: { latitude: 28.4595, longitude: 77.0266 }
    }
  ]);

  useEffect(() => {
    setUser({
      id: '1',
      email: 'rajesh.kumar@autorobotics.com',
      name: 'Rajesh Kumar',
      role: 'sales_executive',
      territory: 'Western India',
      employeeId: 'AR001'
    });
  }, []);

  const checkIn = (locationData) => {
    const newAttendance = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      checkInTime: new Date().toISOString(),
      checkInLocation: locationData,
      status: 'checked_in'
    };
    setAttendance(newAttendance);
  };

  const checkOut = (locationData) => {
    if (attendance) {
      setAttendance({
        ...attendance,
        checkOutTime: new Date().toISOString(),
        checkOutLocation: locationData,
        status: 'checked_out'
      });
    }
  };

  const addVisit = (visitData) => {
    const newVisit = {
      id: Date.now().toString(),
      ...visitData,
      timestamp: new Date().toISOString(),
      date: new Date().toISOString().split('T')[0]
    };
    setVisits(prev => [newVisit, ...prev]);
  };

  return (
    <AppContext.Provider value={{
      user,
      attendance,
      visits,
      customers,
      checkIn,
      checkOut,
      addVisit
    }}>
      {children}
    </AppContext.Provider>
  );
};