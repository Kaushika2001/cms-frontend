# Card Management System - Frontend Setup Guide

## 🚀 Quick Start

### Prerequisites

- Node.js 18.x or later
- npm 9.x or later (comes with Node.js)
- Backend API running on http://localhost:8080

### Installation Steps

1. **Navigate to the project directory**

   ```bash
   cd "d:\Projects\cms frontend"
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment**
   - The `.env` file is already created with default settings
   - Update if your backend API is running on a different URL:
     ```
     VITE_API_BASE_URL=http://localhost:8080/api/v1
     ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

5. **Open your browser**
   - Navigate to: http://localhost:3000
   - The application will automatically reload when you make changes

## 📦 Available Scripts

| Command           | Description                              |
| ----------------- | ---------------------------------------- |
| `npm run dev`     | Start development server on port 3000    |
| `npm run build`   | Build for production (output in `dist/`) |
| `npm run preview` | Preview production build locally         |
| `npm run lint`    | Run ESLint to check code quality         |

## 🏗️ Project Structure

```
src/
├── api/                    # API service layer
│   ├── apiClient.ts       # Axios configuration & interceptors
│   ├── cardService.ts     # Card API endpoints
│   ├── requestService.ts  # Request API endpoints
│   └── index.ts           # API exports
│
├── components/            # React components
│   ├── cards/            # Card management components
│   │   ├── CardList.tsx
│   │   ├── CardForm.tsx
│   │   ├── CardDetails.tsx
│   │   └── index.ts
│   │
│   ├── requests/         # Request management components
│   │   ├── RequestList.tsx
│   │   ├── RequestForm.tsx
│   │   ├── RequestDetails.tsx
│   │   └── index.ts
│   │
│   ├── common/           # Reusable components
│   │   ├── Loading.tsx
│   │   ├── ErrorMessage.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── Modal.tsx
│   │   ├── ConfirmDialog.tsx
│   │   └── index.ts
│   │
│   └── layout/           # Layout components
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       ├── Layout.tsx
│       └── index.ts
│
├── pages/                # Page components
│   └── Dashboard.tsx
│
├── store/                # Zustand state management
│   ├── cardStore.ts
│   ├── requestStore.ts
│   └── index.ts
│
├── types/                # TypeScript type definitions
│   └── index.ts
│
├── utils/                # Utility functions
│   ├── errorHandler.ts
│   ├── validators.ts
│   ├── formatters.ts
│   └── index.ts
│
├── App.tsx               # Main app component with routing
├── main.tsx              # Application entry point
├── index.css             # Global styles
└── vite-env.d.ts         # TypeScript environment types
```

## 🎨 Features

### Card Management

- ✅ View all cards with masked card numbers
- ✅ Create new cards
- ✅ Update existing cards
- ✅ Delete cards
- ✅ Change card status (Activate/Deactivate)
- ✅ Filter cards by status
- ✅ Search cards
- ✅ View detailed card information
- ✅ Track credit/cash utilization

### Request Management

- ✅ View all requests
- ✅ Create activation/closure requests
- ✅ Update pending requests
- ✅ Approve/reject requests
- ✅ Delete pending/rejected requests
- ✅ Filter requests by status/type
- ✅ Search requests
- ✅ View detailed request information

### Dashboard

- ✅ Card statistics overview
- ✅ Request statistics overview
- ✅ Recent activity
- ✅ Quick navigation

## 🔧 Configuration

### API Configuration

Update the API base URL in `.env`:

```env
VITE_API_BASE_URL=http://your-api-url/api/v1
```

### Proxy Configuration

The Vite dev server is configured to proxy API requests:

- All requests to `/api/*` are forwarded to `http://localhost:8080`
- This avoids CORS issues during development

## 🧪 Testing

### Manual Testing Checklist

**Cards:**

- [ ] Create a new card
- [ ] View card details
- [ ] Edit card information
- [ ] Activate an inactive card
- [ ] Deactivate an active card
- [ ] Delete a card
- [ ] Search for cards
- [ ] Filter cards by status

**Requests:**

- [ ] Create activation request
- [ ] Create closure request
- [ ] Edit pending request
- [ ] Approve a request
- [ ] Reject a request
- [ ] Delete a request
- [ ] Search for requests
- [ ] Filter requests by status

## 🐛 Troubleshooting

### Port 3000 already in use

```bash
# Kill the process using port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or specify a different port
npm run dev -- --port 3001
```

### API Connection Issues

1. Verify backend is running: http://localhost:8080/api/v1/cards
2. Check `.env` file has correct API URL
3. Check browser console for CORS errors
4. Verify proxy configuration in `vite.config.ts`

### Module Not Found Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors

```bash
# Clear TypeScript cache
rm -rf node_modules/.vite
npm run dev
```

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🔐 Security Notes

1. **Card Numbers**: Full card numbers are only sent to the API. The UI displays masked versions.
2. **Authentication**: Currently no authentication is implemented. Add auth tokens in `apiClient.ts` as needed.
3. **HTTPS**: Always use HTTPS in production.
4. **Environment Variables**: Never commit `.env` file with production credentials.

## 📈 Performance Tips

1. **Lazy Loading**: Components are loaded on-demand via React Router
2. **State Management**: Zustand provides minimal re-renders
3. **Optimized Builds**: Vite provides fast, optimized production builds
4. **Code Splitting**: Automatic code splitting per route

## 🚀 Deployment

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Deploy to Various Platforms

**Netlify:**

```bash
# Build command
npm run build

# Publish directory
dist
```

**Vercel:**

```bash
vercel --prod
```

**Custom Server:**

```bash
npm run build
# Upload dist/ folder to your web server
```

## 🤝 Development Workflow

1. **Create a new branch**

   ```bash
   git checkout -b feature/my-feature
   ```

2. **Make changes and test**

   ```bash
   npm run dev
   ```

3. **Check for linting errors**

   ```bash
   npm run lint
   ```

4. **Build and test production**

   ```bash
   npm run build
   npm run preview
   ```

5. **Commit and push**
   ```bash
   git add .
   git commit -m "Add my feature"
   git push origin feature/my-feature
   ```

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vitejs.dev)
- [Zustand Documentation](https://docs.pmnd.rs/zustand)
- [Axios Documentation](https://axios-http.com/docs/intro)
- [React Router Documentation](https://reactrouter.com)

## 📞 Support

For issues or questions:

1. Check this guide first
2. Review the API documentation
3. Check browser console for errors
4. Contact the development team

---

**Happy Coding! 🎉**
