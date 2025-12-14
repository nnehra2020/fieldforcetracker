// Utility functions
export const createPageUrl = (pageName, params = '') => {
  const routes = {
    'Home': '/',
    'EmployeeDashboard': '/employee-dashboard',
    'AdminDashboard': '/admin-dashboard',
    'Customers': '/customers',
    'MyVisits': '/my-visits',
    'NewVisit': '/new-visit',
    'VisitDetails': '/visit-details',
    'EmployeeDetail': '/employee-detail'
  };
  
  const basePath = routes[pageName] || '/';
  return params ? `${basePath}?${params}` : basePath;
};