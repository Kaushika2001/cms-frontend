# Card Management System - Frontend

A modern React + TypeScript frontend application for managing credit/debit cards and their requests.

## Features

- 🎯 Card Management (Create, Read, Update, Delete)
- 📝 Request Management (Activation, Closure)
- 🔍 Advanced Filtering and Search
- 📊 Real-time Status Updates
- 🎨 Clean and Responsive UI
- 🛡️ Type-safe with TypeScript
- ⚡ Fast Development with Vite

## Tech Stack

- **React 18** - UI Library
- **TypeScript** - Type Safety
- **Vite** - Build Tool
- **Zustand** - State Management
- **Axios** - HTTP Client
- **React Router** - Routing
- **date-fns** - Date Utilities

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository

```bash
cd "d:\Projects\cms frontend"
```

2. Install dependencies

```bash
npm install
```

3. Create environment file

```bash
cp .env.example .env
```

4. Update `.env` with your API URL

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

5. Start development server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Project Structure

```
src/
├── api/              # API service layer
│   ├── cardService.ts
│   └── requestService.ts
├── components/       # React components
│   ├── cards/
│   │   ├── CardList.tsx
│   │   ├── CardForm.tsx
│   │   ├── CardDetails.tsx
│   │   └── CardFilters.tsx
│   ├── requests/
│   │   ├── RequestList.tsx
│   │   ├── RequestForm.tsx
│   │   └── RequestDetails.tsx
│   ├── common/
│   │   ├── ErrorMessage.tsx
│   │   ├── Loading.tsx
│   │   └── StatusBadge.tsx
│   └── layout/
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       └── Layout.tsx
├── store/           # Zustand stores
│   ├── cardStore.ts
│   └── requestStore.ts
├── types/           # TypeScript definitions
│   └── index.ts
├── utils/           # Utility functions
│   ├── errorHandler.ts
│   ├── validators.ts
│   └── formatters.ts
├── App.tsx          # Main application
├── main.tsx         # Entry point
└── index.css        # Global styles
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## API Integration

The frontend integrates with the Card Management System backend API. Ensure the backend is running on `http://localhost:8080` or update the `VITE_API_BASE_URL` in your `.env` file.

### API Endpoints Used

**Cards:**

- GET `/api/v1/cards` - Get all cards
- GET `/api/v1/cards/{cardNumber}` - Get card by number
- POST `/api/v1/cards` - Create new card
- PUT `/api/v1/cards/{cardNumber}` - Update card
- PATCH `/api/v1/cards/{cardNumber}/status` - Update card status
- DELETE `/api/v1/cards/{cardNumber}` - Delete card

**Requests:**

- GET `/api/v1/requests` - Get all requests
- GET `/api/v1/requests/{requestId}` - Get request by ID
- POST `/api/v1/requests` - Create new request
- PUT `/api/v1/requests/{requestId}` - Update request
- POST `/api/v1/requests/{requestId}/process` - Approve/Reject request
- DELETE `/api/v1/requests/{requestId}` - Delete request

## Environment Variables

| Variable            | Description          | Default                        |
| ------------------- | -------------------- | ------------------------------ |
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:8080/api/v1` |

## Building for Production

```bash
npm run build
```

The build output will be in the `dist` directory.

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

This project is proprietary software.

## Support

For issues or questions, contact the development team.
