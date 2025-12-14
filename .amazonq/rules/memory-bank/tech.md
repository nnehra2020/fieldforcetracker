# AutoRobotics Field Force Tracker - Technology Stack

## Programming Languages & Versions

### JavaScript (ES2022+)
- **Primary Language**: Modern JavaScript with ES modules
- **Module System**: ES6+ imports/exports throughout codebase
- **Async/Await**: Promise-based asynchronous operations
- **Destructuring**: Extensive use of object and array destructuring

### JSX (React 18.2.0)
- **Component Syntax**: Functional components with hooks
- **Fragment Usage**: React.Fragment for multiple element returns
- **Conditional Rendering**: Ternary operators and logical AND
- **Event Handling**: Modern event handler patterns

## Core Framework & Libraries

### React Ecosystem
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.8.0"
}
```
- **React 18**: Latest stable version with concurrent features
- **React Router v6**: Modern routing with data loading patterns
- **Functional Components**: Hooks-based component architecture
- **Context API**: State management without external libraries

### Backend & Database
```json
{
  "@supabase/supabase-js": "^2.87.1"
}
```
- **Supabase**: PostgreSQL database with real-time capabilities
- **Authentication**: Built-in user management and session handling
- **Real-time Subscriptions**: Live data updates across clients
- **Row Level Security**: Database-level access control

### UI & Styling
```json
{
  "tailwindcss": "^3.3.0",
  "lucide-react": "^0.263.1"
}
```
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Modern icon library with React components
- **Responsive Design**: Mobile-first responsive layouts
- **Custom Components**: Reusable UI component library

### Utilities & Helpers
```json
{
  "date-fns": "^2.29.3"
}
```
- **Date-fns**: Lightweight date manipulation library
- **Modular Imports**: Tree-shaking friendly date utilities
- **Timezone Support**: Locale-aware date formatting

## Build System & Development Tools

### Vite Build System
```json
{
  "vite": "^4.4.5",
  "@vitejs/plugin-react": "^4.0.3"
}
```
- **Fast Development**: Hot module replacement (HMR)
- **Optimized Builds**: Rollup-based production bundling
- **ES Modules**: Native ES module support
- **Plugin Architecture**: React plugin for JSX transformation

### CSS Processing
```json
{
  "postcss": "^8.4.24",
  "autoprefixer": "^10.4.14"
}
```
- **PostCSS**: CSS transformation and optimization
- **Autoprefixer**: Automatic vendor prefix addition
- **Tailwind Integration**: JIT compilation for utility classes

## Development Commands

### Local Development
```bash
npm run dev          # Start development server (Vite)
npm run build        # Create production build
npm run preview      # Preview production build locally
```

### Development Server Features
- **Port**: Default Vite development server (typically 5173)
- **Hot Reload**: Automatic browser refresh on file changes
- **Fast Refresh**: React component state preservation during updates
- **Error Overlay**: In-browser error reporting during development

## Environment Configuration

### Environment Variables
```bash
# .env file structure
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```
- **Vite Prefix**: All environment variables must start with `VITE_`
- **Build-time Injection**: Variables embedded during build process
- **Client-side Access**: Available in browser through `import.meta.env`

### Configuration Files
- **vite.config.js**: Vite build configuration and plugins
- **tailwind.config.js**: Tailwind CSS customization and theme
- **postcss.config.js**: PostCSS plugin configuration
- **package.json**: Dependencies, scripts, and project metadata

## Database Technology

### PostgreSQL (via Supabase)
- **Relational Database**: ACID-compliant PostgreSQL instance
- **Real-time Engine**: WebSocket-based live data synchronization
- **RESTful API**: Auto-generated API from database schema
- **Authentication**: JWT-based user authentication system

### Database Features
- **Row Level Security**: Fine-grained access control
- **Triggers & Functions**: Server-side business logic
- **Full-text Search**: Built-in search capabilities
- **Geospatial Support**: PostGIS for location-based queries

## Location & Mapping Services

### Browser Geolocation API
- **GPS Coordinates**: Latitude/longitude capture
- **Permission Handling**: User consent for location access
- **Accuracy Options**: High accuracy GPS positioning
- **Error Handling**: Graceful fallbacks for location failures

### Geocoding Integration
- **Address Resolution**: Convert coordinates to human-readable addresses
- **Reverse Geocoding**: Location name lookup from coordinates
- **Location Validation**: Verify reported vs. actual positions
- **Distance Calculations**: Proximity-based verification logic

## Deployment & CI/CD

### GitHub Actions
```yaml
# .github/workflows/deploy.yml
- Automated deployment pipeline
- Build verification and testing
- Production deployment triggers
```

### Deployment Targets
- **Vercel**: Recommended deployment platform (from README)
- **Static Hosting**: Vite builds to static files
- **Environment Variables**: Secure configuration management
- **Domain Configuration**: Custom domain support

## Performance Optimizations

### Build Optimizations
- **Code Splitting**: Automatic route-based splitting
- **Tree Shaking**: Dead code elimination
- **Minification**: JavaScript and CSS compression
- **Asset Optimization**: Image and resource optimization

### Runtime Performance
- **React 18 Features**: Concurrent rendering capabilities
- **Lazy Loading**: Dynamic imports for route components
- **Memoization**: React.memo and useMemo for optimization
- **Bundle Analysis**: Vite bundle analyzer for size monitoring