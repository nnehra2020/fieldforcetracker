// Utility functions
export const createPageUrl = (pageName, params = '') => {
  const routes = {
    'Home': '/',
    'EmployeeDashboard': '/employee-dashboard',
    'AdminDashboard': '/team-dashboard',
    'Customers': '/customers',
    'MyVisits': '/my-visits',
    'NewVisit': '/new-visit',
    'VisitDetails': '/visit-details',
    'EmployeeDetail': '/employee-detail'
  };
  
  const basePath = routes[pageName] || '/';
  if (params) {
    return `${basePath}?${params}`;
  }
  return basePath;
};