# AutoRobotics Field Force Tracker - Development Guidelines

## Code Quality Standards

### File Structure and Naming Conventions
- **Component Files**: Use PascalCase for React components (e.g., `SupabaseContext.jsx`, `EmployeeDashboard.jsx`)
- **Utility Files**: Use camelCase for utility modules (e.g., `geocode.js`, `dateUtils.js`)
- **File Extensions**: Use `.jsx` for React components, `.js` for utility functions
- **Import Paths**: Use relative imports with explicit file extensions (e.g., `'../context/SupabaseContext.jsx'`)

### Import Organization Pattern
```javascript
// 1. React and core libraries first
import React, { useState, useEffect, useMemo } from 'react';

// 2. External libraries
import { format } from 'date-fns';
import { useNavigate, useLocation } from 'react-router-dom';

// 3. Internal context and hooks
import { useSupabase } from '../context/SupabaseContext.jsx';

// 4. UI components (using @ alias)
import { Card } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";

// 5. Icons from lucide-react
import { Building2, Phone, MapPin, ArrowLeft } from "lucide-react";

// 6. Local components and utilities
import Header from "@/components/Header.jsx";
import { geocodeAddress } from "@/utils/geocode.js";
```

### Component Structure Standards
- **Functional Components**: Use function declarations with default export
- **State Management**: Prefer `useState` and `useEffect` hooks over class components
- **Props Destructuring**: Destructure props in function parameters when practical
- **Early Returns**: Use early returns for loading states and error conditions

### Error Handling Patterns
```javascript
// Consistent try-catch with user-friendly error messages
try {
  const result = await apiCall();
  return result;
} catch (error) {
  console.error('Specific operation error:', error);
  throw new Error('User-friendly error message');
}

// Graceful fallbacks for optional data
const customerName = visit.customers?.name || 'Customer';
const phoneNumber = customer.phone || '';
```

## Semantic Patterns and Architecture

### Context Provider Pattern (Frequency: 100% of data management)
```javascript
// Comprehensive context with error boundaries
export const SupabaseProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Centralized error handling
  const handleError = (error, operation) => {
    console.error(`${operation} error:`, error);
    // Additional error reporting logic
  };

  return (
    <SupabaseContext.Provider value={{
      user, loading, isAuthenticated,
      // ... all methods
    }}>
      {children}
    </SupabaseContext.Provider>
  );
};
```

### Custom Hook Pattern for Context Access
```javascript
export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error('useSupabase must be used within SupabaseProvider');
  }
  return context;
};
```

### Loading State Management Pattern (Frequency: 90% of async operations)
```javascript
const [loading, setLoading] = useState(false);
const [data, setData] = useState(null);

const fetchData = async () => {
  try {
    setLoading(true);
    const result = await apiCall();
    setData(result);
  } catch (error) {
    handleError(error);
  } finally {
    setLoading(false);
  }
};
```

### Location Services Integration Pattern
```javascript
// Consistent geolocation handling with error management
navigator.geolocation.getCurrentPosition(
  (position) => {
    const location = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy
    };
    setCurrentLocation(location);
  },
  (error) => {
    setLocationError(error?.message || 'Location access denied');
  },
  { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
);
```

### Database Query Patterns
```javascript
// Supabase query with proper error handling and data transformation
const { data, error } = await supabase
  .from('table_name')
  .select(`
    *,
    related_table (field1, field2)
  `)
  .eq('user_id', user.id)
  .order('created_at', { ascending: false });

if (error) throw error;
return data || [];
```

## UI Component Patterns

### Conditional Rendering with Ternary Operators (Frequency: 95% of conditional UI)
```javascript
{isLoading ? (
  <div className="animate-pulse">Loading...</div>
) : data ? (
  <DataComponent data={data} />
) : (
  <EmptyState />
)}
```

### Card-Based Layout Pattern
```javascript
<Card className="p-6 shadow-lg rounded-2xl">
  <div className="flex items-center gap-3 mb-4">
    <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
      <Icon className="w-6 h-6 text-blue-600" />
    </div>
    <div>
      <h3 className="font-semibold text-slate-900">Title</h3>
      <p className="text-sm text-slate-500">Description</p>
    </div>
  </div>
  {/* Content */}
</Card>
```

### Button Interaction Patterns
```javascript
// Event propagation control for nested clickable elements
<Button
  onClick={(e) => {
    e.stopPropagation();
    handleAction();
  }}
  className="hover:bg-blue-50 transition-all duration-200"
>
  Action
</Button>
```

### Form Handling Pattern
```javascript
const [formData, setFormData] = useState({
  field1: '',
  field2: '',
  // ... other fields
});

const handleInputChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value
  });
};

const handleSubmit = async (e) => {
  e.preventDefault();
  if (!formData.requiredField) return;
  
  setLoading(true);
  try {
    await submitData(formData);
    navigate('/success-route');
  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
};
```

## Styling and Design Patterns

### Tailwind CSS Class Organization
```javascript
// Responsive design with mobile-first approach
className="w-full h-10 px-3 py-2 border border-slate-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"

// Gradient backgrounds for primary actions
className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"

// Consistent spacing and shadows
className="p-6 shadow-lg rounded-2xl"
```

### Animation and Transition Patterns
```javascript
// Hover effects with scale and shadow
className="transform hover:scale-[1.02] hover:shadow-xl transition-all duration-300"

// Loading animations
className="animate-pulse"
className="animate-spin"

// Status indicators with pulse animation
<span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
```

### Color Scheme Consistency
- **Primary Actions**: Blue gradient (`from-blue-600 to-indigo-600`)
- **Success States**: Emerald (`bg-emerald-100 text-emerald-700`)
- **Warning States**: Amber (`bg-amber-100 text-amber-700`)
- **Error States**: Red (`bg-red-100 text-red-700`)
- **Neutral Elements**: Slate (`bg-slate-100 text-slate-700`)

## Data Validation and Security

### Input Validation Pattern
```javascript
// Client-side validation with user feedback
const validateForm = (data) => {
  const errors = {};
  
  if (!data.name?.trim()) {
    errors.name = 'Name is required';
  }
  
  if (data.email && !/\S+@\S+\.\S+/.test(data.email)) {
    errors.email = 'Invalid email format';
  }
  
  return errors;
};
```

### Secure Data Handling
```javascript
// Sanitize user inputs
const sanitizedData = {
  name: formData.name?.trim(),
  email: formData.email?.toLowerCase().trim(),
  phone: formData.phone?.replace(/[^\d+]/g, '')
};

// Environment variable access pattern
const apiKey = import.meta.env.VITE_API_KEY;
```

### Permission-Based UI Rendering
```javascript
{user?.role === 'admin' && (
  <AdminOnlyComponent />
)}

{isAuthenticated ? (
  <AuthenticatedContent />
) : (
  <LoginPrompt />
)}
```

## Performance Optimization Patterns

### Memoization for Expensive Calculations
```javascript
const filteredData = useMemo(() => {
  return data.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
}, [data, searchQuery]);

const groupedData = useMemo(() => {
  return data.reduce((acc, item) => {
    const key = item.category;
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});
}, [data]);
```

### Debounced Effects for API Calls
```javascript
useEffect(() => {
  const timer = setTimeout(async () => {
    if (searchQuery.length > 2) {
      await performSearch(searchQuery);
    }
  }, 500);

  return () => clearTimeout(timer);
}, [searchQuery]);
```

### Conditional Effect Dependencies
```javascript
useEffect(() => {
  if (user && !data) {
    loadData();
  }
}, [user, data]);
```

## Testing and Debugging Standards

### Console Logging Pattern
```javascript
// Structured logging with context
console.info('[geocode] start', {
  hasLocationIq,
  hasMapbox,
  fullQueryLength: fullQuery.length
});

// Error logging with operation context
console.error('OAuth user handling error:', error);
```

### Development-Only Features
```javascript
// Environment-specific behavior
const isDevelopment = import.meta.env.DEV;
if (isDevelopment) {
  console.log('Debug info:', debugData);
}
```

### Error Boundary Patterns
```javascript
// Graceful error handling with user feedback
try {
  await riskyOperation();
} catch (error) {
  console.error('Operation failed:', error);
  setUserMessage('Something went wrong. Please try again.');
}
```