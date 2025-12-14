import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase.js';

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

  useEffect(() => {
    loadCustomers();
    handleAuthSession();
  }, []);

  const handleAuthSession = async () => {
    try {
      setLoading(true);
      
      // Check for existing session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Session retrieval error:', sessionError);
        setLoading(false);
        return;
      }
      
      if (session?.user) {
        await handleOAuthUser(session.user);
      }
      
      // Listen for auth state changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        try {
          switch (event) {
            case 'SIGNED_IN':
              if (session?.user) {
                await handleOAuthUser(session.user);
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
        }
      });
      
      return () => {
        subscription?.unsubscribe();
      };
    } catch (error) {
      console.error('Auth session initialization error:', error);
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
          created_at: new Date().toISOString(),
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

  const loadUser = async (email = 'rajesh.kumar@autorobotics.com') => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
      
      if (error) {
        console.error('Supabase error:', error);
        setUser(null);
        setIsAuthenticated(false);
      } else {
        setUser(data);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error loading user:', error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      // Demo authentication for multiple users
      const validCredentials = {
        'rajesh.kumar@autorobotics.com': { password: 'demo123', name: 'Rajesh Kumar', role: 'sales_executive', territory: 'Western India', employee_id: 'AR001' },
        'priya.sharma@autorobotics.com': { password: 'demo123', name: 'Priya Sharma', role: 'sales_executive', territory: 'Northern India', employee_id: 'AR002' },
        'admin@autorobotics.com': { password: 'admin123', name: 'Admin User', role: 'admin', territory: 'All India', employee_id: 'AR999' }
      };
      
      const userConfig = validCredentials[email];
      if (userConfig && userConfig.password === password) {
        // Try to load user from database
        const { data: existingUser } = await supabase
          .from('users')
          .select('*')
          .eq('email', email)
          .single();
        
        if (!existingUser) {
          // Create user if doesn't exist
          await supabase
            .from('users')
            .insert({
              email: email,
              name: userConfig.name,
              role: userConfig.role,
              territory: userConfig.territory,
              employee_id: userConfig.employee_id
            });
        }
        
        await loadUser(email);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };



  const loginWithGoogle = async () => {
    try {
      setLoading(true);
      
      // Validate environment
      if (!window.location.origin) {
        throw new Error('Invalid environment: missing origin');
      }
      
      const redirectUrl = `${window.location.origin}/dashboard`;
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          queryParams: {
            access_type: 'offline',
            prompt: 'select_account', // Always show account selector
            hd: 'autorobotics.com' // Optional: restrict to company domain
          },
          scopes: 'email profile' // Minimal required scopes
        }
      });
      
      if (error) {
        throw new Error(`OAuth initialization failed: ${error.message}`);
      }
      
      // OAuth redirect will happen automatically
      return { success: true, data };
      
    } catch (error) {
      console.error('Google OAuth initialization error:', error);
      setLoading(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Logout error:', error);
      }
      
      // Clear state regardless of API response
      await handleSignOut();
      
    } catch (error) {
      console.error('Logout process error:', error);
      // Force clear state on any error
      await handleSignOut();
    } finally {
      setLoading(false);
    }
  };

  const loadCustomers = async () => {
    try {
      const { data } = await supabase
        .from('customers')
        .select('*')
        .order('name');
      setCustomers(data || []);
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  const checkIn = async (locationData) => {
    if (!user) return;
    
    try {
      const { data } = await supabase
        .from('attendance')
        .insert({
          user_id: user.id,
          date: new Date().toISOString().split('T')[0],
          check_in_time: new Date().toISOString(),
          check_in_latitude: locationData.latitude,
          check_in_longitude: locationData.longitude,
          check_in_address: locationData.address,
          status: 'checked_in'
        })
        .select()
        .single();
      
      return data;
    } catch (error) {
      console.error('Error checking in:', error);
    }
  };

  const checkOut = async (attendanceId, locationData) => {
    try {
      const { data } = await supabase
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
      
      return data;
    } catch (error) {
      console.error('Error checking out:', error);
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

    const customer = customers.find(c => c.id === visitData.customerId);
    const today = new Date().toISOString().split('T')[0];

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
    
    // Calculate distance
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371e3;
      const φ1 = lat1 * Math.PI/180;
      const φ2 = lat2 * Math.PI/180;
      const Δφ = (lat2-lat1) * Math.PI/180;
      const Δλ = (lon2-lon1) * Math.PI/180;

      const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                Math.cos(φ1) * Math.cos(φ2) *
                Math.sin(Δλ/2) * Math.sin(Δλ/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

      return Math.round(R * c);
    };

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
    
    try {
      const { data } = await supabase
        .from('attendance')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', new Date().toISOString().split('T')[0])
        .single();
      
      return data;
    } catch (error) {
      return null;
    }
  };

  const getTodayVisits = async () => {
    if (!user) return [];
    
    try {
      const { data } = await supabase
        .from('visits')
        .select(`
          *,
          customers (name, address)
        `)
        .eq('user_id', user.id)
        .gte('created_at', new Date().toISOString().split('T')[0])
        .order('created_at', { ascending: false });
      
      return data || [];
    } catch (error) {
      console.error('Error loading visits:', error);
      return [];
    }
  };

  const getAllVisits = async (date) => {
    try {
      const targetDate = date || new Date().toISOString().split('T')[0];
      const startDate = new Date(`${targetDate}T00:00:00.000Z`);
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 1);

      const { data } = await supabase
        .from('visits')
        .select(`
          *,
          customers (name, address, latitude, longitude),
          users (name, email)
        `)
        .gte('created_at', startDate.toISOString())
        .lt('created_at', endDate.toISOString())
        .order('created_at', { ascending: false });
      
      return data || [];
    } catch (error) {
      console.error('Error loading all visits:', error);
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
      const { data } = await supabase
        .from('customers')
        .insert({
          name: customerData.name,
          address: customerData.address,
          phone: customerData.phone,
          type: customerData.type,
          city: customerData.city,
          state: customerData.state,
          postal_code: customerData.postalCode,
          country: customerData.country,
          contact_person: customerData.contactPerson,
          email: customerData.email,
          latitude: customerData.latitude,
          longitude: customerData.longitude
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

  return (
    <SupabaseContext.Provider value={{
      user,
      customers,
      loading,
      isAuthenticated,
      login,
      loginWithGoogle,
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
      getVisitById,
      loadCustomers,
      handleOAuthUser,
      getAllUsers
    }}>
      {children}
    </SupabaseContext.Provider>
  );
};
