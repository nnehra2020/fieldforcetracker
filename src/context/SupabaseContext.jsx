import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase.js';
import { toLocalDateString, getLocalDayRange } from '../utils/dateUtils.js';
import { calculateDistance } from '../utils/geocode.js';

const SupabaseContext = createContext();

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error('useSupabase must be used within SupabaseProvider');
  }
  return context;
};

export const SupabaseProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState(null);



  useEffect(() => {
    handleAuthSession();
  }, []);

  const handleAuthSession = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Check for existing session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Session retrieval error:', sessionError);
        setError(sessionError.message);
        setLoading(false);
        return;
      }
      
      if (session?.user) {
        await handleOAuthUser(session.user);
        await loadCustomers();
      }
      
      // Listen for auth state changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        try {
          switch (event) {
            case 'SIGNED_IN':
              if (session?.user) {
                await handleOAuthUser(session.user);
                await loadCustomers();
              }
              break;
            case 'SIGNED_OUT':
              await handleSignOut();
              break;
            case 'TOKEN_REFRESHED':
              // Handle token refresh if needed
              break;
            default:
              break;
          }
        } catch (error) {
          console.error('Auth state change error:', error);
          setError(error.message);
        }
      });
      
      return () => {
        subscription?.unsubscribe();
      };
    } catch (error) {
      console.error('Auth session initialization error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const completeVisit = async (visitId, completionData) => {
    if (!user) return;
    try {
      const { photoUrl, photoMetadata } = await uploadVisitPhoto(completionData.photoData);
      const payload = {
        visit_outcome: completionData.outcome || null,
        order_value: completionData.orderValue ? Number(completionData.orderValue) : null,
        checkout_latitude: completionData.checkoutLocation?.latitude || null,
        checkout_longitude: completionData.checkoutLocation?.longitude || null,
        checkout_address: completionData.checkoutLocation?.address || null,
        checkout_photo_url: photoUrl,
        checkout_photo_metadata: photoMetadata,
        status: 'completed'
      };
      const { data, error } = await supabase
        .from('visits')
        .update(payload)
        .eq('id', visitId)
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error completing visit:', error);
      throw error;
    }
  };

  const updateVisitNotes = async (visitId, notes) => {
    try {
      const { error } = await supabase
        .from('visits')
        .update({ notes })
        .eq('id', visitId);
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error updating visit notes:', error);
      throw error;
    }
  };

  const handleSignOut = async () => {
    try {
      setUser(null);
      setIsAuthenticated(false);
      // Clear any cached data
      setCustomers([]);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const handleOAuthUser = async (authUser) => {
    try {
      if (!authUser?.email) {
        throw new Error('Invalid user data: missing email');
      }

      // Check if user exists in our users table
      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('email', authUser.email)
        .maybeSingle(); // Use maybeSingle to avoid error when no user found
      
      if (fetchError) {
        throw new Error(`Database query failed: ${fetchError.message}`);
      }
      
      let user = existingUser;
      
      if (!existingUser) {
        // Create new user with proper validation
        const userData = {
          email: authUser.email.toLowerCase().trim(),
          name: extractUserName(authUser),
          role: determineUserRole(authUser.email),
          territory: assignTerritory(authUser.email),
          employee_id: generateEmployeeId(),
          auth_provider: 'google',
          is_active: true
        };
        
        const { data: createdUser, error: createError } = await supabase
          .from('users')
          .insert(userData)
          .select()
          .single();
        
        if (createError) {
          throw new Error(`User creation failed: ${createError.message}`);
        }
        
        user = createdUser;
        
        // Log user creation for audit
        console.info('New user created:', {
          id: user.id,
          email: user.email,
          role: user.role,
          timestamp: new Date().toISOString()
        });
      } else {
        // Update last login timestamp
        await supabase
          .from('users')
          .update({ 
            last_login: new Date().toISOString(),
            is_active: true 
          })
          .eq('id', existingUser.id);
      }
      
      setUser(user);
      setIsAuthenticated(true);
      
    } catch (error) {
      console.error('OAuth user handling error:', error);
      
      // Sign out on error to prevent inconsistent state
      await supabase.auth.signOut();
      setUser(null);
      setIsAuthenticated(false);
      
      throw error; // Re-throw for UI error handling
    }
  };

  // Helper methods for user creation
  const extractUserName = (authUser) => {
    return authUser.user_metadata?.full_name || 
           authUser.user_metadata?.name || 
           authUser.email.split('@')[0].replace(/[._]/g, ' ');
  };

  const determineUserRole = (email) => {
    // Admin emails
    const adminEmails = ['admin@autorobotics.com'];
    if (adminEmails.includes(email)) return 'admin';
    
    // Company domain gets sales_executive
    if (email.endsWith('@autorobotics.com')) return 'sales_executive';
    
    // External users get limited access
    return 'sales_executive';
  };

  const assignTerritory = (email) => {
    // Territory assignment logic
    const territoryMap = {
      'rajesh.kumar@autorobotics.com': 'Western India',
      'priya.sharma@autorobotics.com': 'Northern India'
    };
    
    return territoryMap[email] || 'General';
  };

  const generateEmployeeId = () => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `EMP${timestamp}${random}`.toUpperCase();
  };

  const loadUser = async (email) => {
    if (!email) {
      setError('Email is required');
      setUser(null);
      setIsAuthenticated(false);
      setLoading(false);
      return;
    }
    
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
      
      if (error) {
        console.error('Supabase error:', error);
        setError(error.message);
        setUser(null);
        setIsAuthenticated(false);
      } else {
        setUser(data);
        setIsAuthenticated(true);
        setError(null);
      }
    } catch (error) {
      console.error('Error loading user:', error);
      setError(error.message);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      setLoading(true);
      
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password
      });

      if (error) throw error;

      // Check if email is verified
      if (!data.user.email_confirmed_at) {
        throw new Error('Please verify your email before signing in. Check your inbox for the verification link.');
      }

      // Check employee status and activate if verified
      const { data: employee, error: employeeError } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (employeeError) {
        throw new Error('Employee record not found. Contact administrator.');
      }

      // Activate employee if they just verified email
      if (employee.status === 'pending') {
        await supabase
          .from('users')
          .update({ status: 'active' })
          .eq('email', email);
      }

      // Check if employee is active
      if (employee.status === 'inactive') {
        throw new Error('Your account has been deactivated. Contact administrator.');
      }

      // Load user data
      await loadUser(email);
      await loadCustomers();
      return true;
    } catch (error) {
      console.error('Login error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };





  const logout = () => {
    // Clear state immediately
    setUser(null);
    setIsAuthenticated(false);
    setCustomers([]);
    
    // Sign out from Supabase (don't wait)
    supabase.auth.signOut().catch(console.error);
    
    // Force reload to login page for GitHub Pages
    window.location.replace(window.location.origin + '/fieldforcetracker/#/login');
  };

  const loadCustomers = async () => {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('name');
      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  const checkIn = async (locationData) => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('attendance')
        .insert({
          user_id: user.id,
          date: toLocalDateString(),
          check_in_time: new Date().toISOString(),
          check_in_latitude: locationData.latitude,
          check_in_longitude: locationData.longitude,
          check_in_address: locationData.address,
          status: 'checked_in'
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error checking in:', error);
      throw error;
    }
  };

  const checkOut = async (attendanceId, locationData) => {
    try {
      const { data, error } = await supabase
        .from('attendance')
        .update({
          check_out_time: new Date().toISOString(),
          check_out_latitude: locationData.latitude,
          check_out_longitude: locationData.longitude,
          check_out_address: locationData.address,
          status: 'checked_out'
        })
        .eq('id', attendanceId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error checking out:', error);
      throw error;
    }
  };

  const uploadVisitPhoto = async (photoData) => {
    const file = photoData?.file || photoData?.photo;
    if (!file) return { photoUrl: null, photoMetadata: null };

    try {
      const fileName = `visit-${user?.id || 'anon'}-${Date.now()}.jpg`;
      const contentType = file.type || 'image/jpeg';
      const { data: storageData, error: storageError } = await supabase
        .storage
        .from('visit-photos')
        .upload(fileName, file, { contentType, upsert: true });

      if (storageError) {
        throw storageError;
      }

      const { data: publicUrl } = supabase.storage.from('visit-photos').getPublicUrl(storageData.path);

      return {
        photoUrl: publicUrl?.publicUrl || null,
        photoMetadata: {
          address: photoData.address,
          location: photoData.location,
          timestamp: photoData.timestamp,
          accuracy: photoData.metadata?.accuracy
        }
      };
    } catch (error) {
      console.error('Photo upload failed:', error);
      throw new Error('Photo upload failed. Check bucket permissions and network.');
    }
  };

  const addVisit = async (visitData) => {
    if (!user) return;

    // Validate visit date - only allow visits for today
    const today = toLocalDateString();
    const visitDate = visitData.visitDate || today;
    
    if (visitDate !== today) {
      throw new Error('Visits can only be logged for today. Past or future visits are not allowed.');
    }

    const customer = customers.find(c => c.id === visitData.customerId);

    try {
      const { data: attendanceRecord, error: attendanceError } = await supabase
        .from('attendance')
        .select('id, check_out_time')
        .eq('user_id', user.id)
        .eq('date', today)
        .maybeSingle();

      if (attendanceError && attendanceError.code !== 'PGRST116') {
        throw attendanceError;
      }

      if (!attendanceRecord) {
        throw new Error('Please check in before logging a visit.');
      }

      if (attendanceRecord.check_out_time) {
        throw new Error('You have already checked out for today.');
      }
    } catch (error) {
      console.error('Attendance validation failed:', error);
      throw error;
    }

    const compiledNotes = [
      visitData.outcome ? `Outcome: ${visitData.outcome}` : null,
      visitData.orderValue ? `Order Value: ${visitData.orderValue}` : null,
      visitData.notes || null
    ].filter(Boolean).join('\n');
    


    const distance = customer ? calculateDistance(
      visitData.visitLocation.latitude,
      visitData.visitLocation.longitude,
      customer.latitude,
      customer.longitude
    ) : null;

    let geofenceStatus = 'unknown';
    if (distance != null) {
      if (distance <= 200) geofenceStatus = 'verified';
      else if (distance <= 500) geofenceStatus = 'nearby';
      else geofenceStatus = 'mismatch';
    }

    if (visitData.overrideReason && distance != null && distance > 200) {
      geofenceStatus = 'override';
    }

    const { photoUrl, photoMetadata } = await uploadVisitPhoto(visitData.photoData);

    try {
      const { data } = await supabase
        .from('visits')
        .insert({
          user_id: user.id,
          customer_id: visitData.customerId,
          visit_type: visitData.visitType,
          visit_purpose: visitData.visitPurpose,
          visit_outcome: visitData.outcome,
          order_value: visitData.orderValue ? Number(visitData.orderValue) : null,
          notes: compiledNotes,
          requirements: visitData.requirements,
          visit_latitude: visitData.visitLocation.latitude,
          visit_longitude: visitData.visitLocation.longitude,
          visit_address: visitData.visitLocation.address,
          distance_from_customer: distance,
          is_verified: geofenceStatus === 'verified',
          geofence_status: geofenceStatus,
          geofence_override_reason: visitData.overrideReason || null,
          photo_url: photoUrl,
          photo_metadata: photoMetadata,
          status: 'in_progress'
        })
        .select()
        .single();
      
      return data;
    } catch (error) {
      console.error('Error adding visit:', error);
      throw error;
    }
  };

  const getTodayAttendance = async () => {
    if (!user) return null;
    const todayStr = toLocalDateString();
    try {
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', todayStr)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      console.error('Error loading today attendance:', error);
      return null;
    }
  };

  const getTodayVisits = async () => {
    if (!user) return [];
    const { start, end } = getLocalDayRange(toLocalDateString());
    try {
      const { data, error } = await supabase
        .from('visits')
        .select(`
          *,
          customers (name, address)
        `)
        .eq('user_id', user.id)
        .gte('created_at', start.toISOString())
        .lt('created_at', end.toISOString())
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error loading visits:', error);
      return [];
    }
  };

  const getAllVisits = async (date) => {
    try {
      const targetDate = date || toLocalDateString();
      const { start: startDate, end: endDate } = getLocalDayRange(targetDate);

      const { data, error } = await supabase
        .from('visits')
        .select(`
          *,
          customers (name, address, latitude, longitude),
          users (name, email)
        `)
        .gte('created_at', startDate.toISOString())
        .lt('created_at', endDate.toISOString())
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error loading all visits:', error);
      return [];
    }
  };

  const getVisitsByRange = async (startDate, endDate) => {
    if (!user) return [];
    try {
      const { data } = await supabase
        .from('visits')
        .select(`
          *,
          customers (name, address, latitude, longitude),
          users (name, email)
        `)
        .eq('user_id', user.id)
        .gte('created_at', startDate.toISOString())
        .lt('created_at', endDate.toISOString())
        .order('created_at', { ascending: false });
      return data || [];
    } catch (error) {
      console.error('Error loading visits by range:', error);
      return [];
    }
  };

  const getVisitById = async (visitId) => {
    try {
      const { data, error } = await supabase
        .from('visits')
        .select(`
          *,
          customers (*),
          users (name, email)
        `)
        .eq('id', visitId)
        .maybeSingle();
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error loading visit', error);
      return null;
    }
  };

  const addCustomer = async (customerData) => {
    try {
      if (!customerData || !customerData.name) {
        throw new Error('Customer name is required');
      }
      
      const { data } = await supabase
        .from('customers')
        .insert({
          name: customerData.name?.trim(),
          address: customerData.address?.trim() || null,
          phone: customerData.phone?.trim() || null,
          type: customerData.type?.trim() || null,
          city: customerData.city?.trim() || null,
          state: customerData.state?.trim() || null,
          postal_code: customerData.postalCode?.trim() || null,
          country: customerData.country?.trim() || null,
          contact_person: customerData.contactPerson?.trim() || null,
          email: customerData.email?.trim() || null,
          latitude: customerData.latitude || null,
          longitude: customerData.longitude || null
        })
        .select()
        .single();
      
      // Refresh customers list
      await loadCustomers();
      return data;
    } catch (error) {
      console.error('Error adding customer:', error);
      throw error;
    }
  };

  const updateCustomer = async (customerId, updates) => {
    try {
      const payload = {
        name: updates.name,
        address: updates.address,
        phone: updates.phone,
        type: updates.type,
        city: updates.city,
        state: updates.state,
        postal_code: updates.postalCode,
        country: updates.country,
        contact_person: updates.contactPerson,
        email: updates.email,
        latitude: updates.latitude || null,
        longitude: updates.longitude || null
      };

      const { data, error } = await supabase
        .from('customers')
        .update(payload)
        .eq('id', customerId)
        .select()
        .single();

    if (error) throw error;
      await loadCustomers();
      return data;
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  };

  const deleteCustomer = async (customerId) => {
    try {
      // Remove related visits first to satisfy FK constraints
      const { error: visitsError } = await supabase
        .from('visits')
        .delete()
        .eq('customer_id', customerId);
      if (visitsError) throw visitsError;

      const { error: customerError } = await supabase
        .from('customers')
        .delete()
        .eq('id', customerId);

      if (customerError) throw customerError;
      await loadCustomers();
      return true;
    } catch (error) {
      console.error('Error deleting customer:', error);
      throw error;
    }
  };

  const getAllUsers = async () => {
    try {
      const { data } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: true });
      return data || [];
    } catch (error) {
      console.error('Error loading users:', error);
      return [];
    }
  };

  const addEmployee = async (employeeData) => {
    try {
      if (!employeeData || !employeeData.email || !employeeData.name) {
        throw new Error('Employee email and name are required');
      }
      
      // Sanitize input data
      const sanitizedData = {
        ...employeeData,
        email: employeeData.email.trim().toLowerCase(),
        name: employeeData.name.trim(),
        role: employeeData.role || 'employee',
        status: employeeData.status || 'pending'
      };
      
      const { data, error } = await supabase
        .from('users')
        .insert(sanitizedData)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error adding employee:', error);
      throw error;
    }
  };

  const updateEmployee = async (employeeId, updates) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', employeeId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating employee:', error);
      throw error;
    }
  };

  const deleteEmployee = async (employeeId) => {
    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', employeeId);
      
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deleting employee:', error);
      throw error;
    }
  };



  return (
    <SupabaseContext.Provider value={{
      user,
      customers,
      loading,
      isAuthenticated,
      error,
      login,
      logout,
      checkIn,
      checkOut,
      addVisit,
      completeVisit,
      updateVisitNotes,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      getTodayAttendance,
      getTodayVisits,
      getAllVisits,
      getVisitsByRange,
      getVisitById,
      loadCustomers,
      handleOAuthUser,
      getAllUsers,
      addEmployee,
      updateEmployee,
      deleteEmployee
    }}>
      {children}
    </SupabaseContext.Provider>
  );
};
