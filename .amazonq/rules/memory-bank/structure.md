# AutoRobotics Field Force Tracker - Project Structure

## Directory Organization

### Root Level Configuration
```
/Users/thapan/fieldforcetracker/
├── package.json              # Project dependencies and scripts
├── vite.config.js            # Vite build configuration
├── tailwind.config.js        # Tailwind CSS configuration
├── postcss.config.js         # PostCSS processing configuration
├── index.html                # Main HTML entry point
└── README.md                 # Project documentation
```

### Database & Setup Files
```
├── database_schema.sql       # Complete database schema definition
├── demo_data.sql            # Sample data for demonstration
├── quick_demo_setup.sql     # Quick setup script for demos
└── DEMO_SCRIPT.md           # Demo walkthrough instructions
```

### Source Code Structure (`src/`)
```
src/
├── main.jsx                 # Application entry point
├── App.jsx                  # Root application component
├── index.css               # Global styles and Tailwind imports
├── components/             # Reusable UI components
├── pages/                  # Route-based page components
├── context/                # React context providers
├── lib/                    # External service configurations
├── utils/                  # Utility functions and helpers
└── styles/                 # Additional styling resources
```

## Core Components Architecture

### UI Components (`src/components/`)
```
components/
├── ui/                     # Base UI component library
│   ├── badge.jsx          # Status and category badges
│   ├── button.jsx         # Interactive button components
│   ├── card.jsx           # Content container components
│   ├── dialog.jsx         # Modal and popup dialogs
│   ├── input.jsx          # Form input components
│   ├── select.jsx         # Dropdown selection components
│   └── enhanced-button.jsx # Advanced button with animations
├── CameraCapture.jsx      # Photo capture functionality
├── LocationCapture.jsx    # GPS location services
├── LocationVerification.jsx # Location validation logic
├── Header.jsx             # Application navigation header
└── PageTransition.jsx     # Route transition animations
```

### Page Components (`src/pages/`)
```
pages/
├── Login.jsx              # Authentication interface
├── Landing.jsx            # Public landing page
├── Home.jsx               # Main dashboard routing
├── EmployeeDashboard.jsx  # Sales executive interface
├── AdminDashboard.jsx     # Administrative oversight panel
├── Customers.jsx          # Customer database management
├── AddClient.jsx          # New customer registration
├── NewVisit.jsx           # Customer visit logging
├── MyVisits.jsx           # Personal visit history
├── Profile.jsx            # User profile management
└── VisitDetails.jsx       # Individual visit information
```

### Context & State Management (`src/context/`)
```
context/
├── SupabaseContext.jsx    # Database connection and authentication
└── AppContext.jsx         # Global application state management
```

### External Services (`src/lib/`)
```
lib/
└── supabase.js           # Supabase client configuration
```

### Utilities (`src/utils/`)
```
utils/
├── geocode.js            # Location services and geocoding
├── dateUtils.js          # Date formatting and manipulation
└── index.jsx             # Utility function exports
```

## Data Model Structure (`Entities/`)
```
Entities/
├── Customer/             # Customer data model definitions
├── DailyAttendance/      # Attendance tracking models
└── Visit/                # Visit logging data structures
```

## Deployment & CI/CD (`.github/`)
```
.github/
└── workflows/
    └── deploy.yml        # Automated deployment pipeline
```

## Architectural Patterns

### Component Hierarchy
- **App.jsx**: Root component managing routing and global providers
- **Context Providers**: Wrap application with authentication and state management
- **Page Components**: Route-level components handling specific user workflows
- **UI Components**: Reusable interface elements with consistent styling
- **Utility Functions**: Shared logic for common operations

### Data Flow Architecture
1. **Authentication Layer**: SupabaseContext manages user sessions and permissions
2. **State Management**: AppContext provides global state for application data
3. **Component Communication**: Props and context for parent-child data flow
4. **External Services**: Supabase for database operations and real-time updates
5. **Location Services**: Integrated GPS and geocoding for position verification

### Routing Structure
- **Public Routes**: Landing, Login (unauthenticated access)
- **Protected Routes**: All dashboard and operational pages (authenticated access)
- **Role-based Access**: Different interfaces for employees vs. administrators
- **Dynamic Routing**: Parameter-based routes for specific records (visits, customers)

### Styling Architecture
- **Tailwind CSS**: Utility-first CSS framework for consistent styling
- **Component-level Styles**: Scoped styling within individual components
- **Global Styles**: Application-wide styling definitions in index.css
- **Responsive Design**: Mobile-first approach with responsive breakpoints

### Build & Development
- **Vite**: Fast development server and optimized production builds
- **ES Modules**: Modern JavaScript module system
- **Hot Module Replacement**: Real-time development updates
- **Production Optimization**: Automatic code splitting and minification