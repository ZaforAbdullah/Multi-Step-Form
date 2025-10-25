# Multi-Step Form

A modern, responsive multi-step form application built with React, TypeScript, and Tailwind CSS. This project demonstrates advanced form handling, state management, validation, and testing practices.

![Step One - Personal Information](./assets/images/StepOne.png)
_Step 1: Personal Information_

## 🌐 Live Demo

Experience the multi-step form in action: **[View Live Demo](https://zaforabdullah.github.io/Multi-Step-Form/)**

The live demo showcases all features including:

- Complete form flow across all 5 steps
- Real-time validation and error handling
- Responsive design on desktop and mobile
- State persistence across page refreshes

## 🚀 Features

- **Multi-step Form Flow**: 5 intuitive steps for user onboarding
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Form Validation**: Real-time validation using Zod schemas
- **State Management**: Context API with localStorage persistence
- **TypeScript**: Full type safety throughout the application
- **Testing**: Comprehensive unit and E2E test coverage

## 📋 Form Steps

### Step 1: Personal Information

![Step One](./assets/images/StepOne.png)

- Name, email, and phone number collection
- Real-time validation with error messages
- Form persistence across page refreshes

### Step 2: Select Your Plan

![Step Two](./assets/images/StepTwo.png)

- Three subscription plans: Arcade, Advanced, and Pro
- Monthly and yearly billing options
- Visual plan comparison with pricing

### Step 3: Pick Add-ons

![Step Three](./assets/images/StepThree.png)

- Optional service add-ons
- Clear pricing for monthly/yearly billing
- Checkbox selection with descriptions

### Step 4: Finishing Up

![Step Four](./assets/images/StepFour.png)

- Complete order summary
- Plan and add-on details
- Total cost calculation
- Easy plan modification

### Step 5: Thank You

![Step Five](./assets/images/StepFive.png)

- Confirmation screen with complete order summary
- Data automatically cleared from localStorage
- Form remains on final step until user navigates away
- Fresh start on next visit

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript
- **Styling**: Tailwind CSS
- **Form Handling**: React Hook Form + Zod validation
- **State Management**: React Context API
- **Testing**: Vitest, Testing Library, Cypress
- **Build Tool**: Vite
- **Linting**: ESLint + Prettier

## 🚀 Getting Started

### Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0

### Installation

1. Clone the repository:

```bash
cd multi-step-form
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

## 📜 Available Scripts

| Script                  | Description                  |
| ----------------------- | ---------------------------- |
| `npm run dev`           | Start development server     |
| `npm run build`         | Build for production         |
| `npm run preview`       | Preview production build     |
| `npm run test`          | Run unit tests               |
| `npm run test:coverage` | Run tests with coverage      |
| `npm run test:ui`       | Open Vitest UI               |
| `npm run e2e`           | Run E2E tests                |
| `npm run e2e:open`      | Open Cypress UI              |
| `npm run lint`          | Run ESLint                   |
| `npm run lint:fix`      | Fix ESLint issues            |
| `npm run format`        | Format code with Prettier    |
| `npm run type-check`    | Run TypeScript type checking |

## 🧪 Testing

### Unit Tests

```bash
npm run test
```

### E2E Tests

```bash
npm run e2e
```

### Test Coverage

```bash
npm run test:coverage
```

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Basic UI components (Button, Input, Card)
│   └── ErrorBoundary.tsx
├── features/
│   └── multi-step-form/  # Feature-specific code
│       ├── components/   # Form-specific components
│       ├── hooks/        # Custom hooks (FormContext)
│       ├── pages/        # Step components
│       ├── schemas/      # Zod validation schemas
│       └── data/         # Static data (plans, add-ons)
├── lib/                  # Utility functions
├── types/                # TypeScript type definitions
└── styles/               # Global styles
```

## 🎨 Design System

The application uses a consistent design system with:

- **Colors**: Custom color palette with CSS variables
- **Typography**: Ubuntu font family with multiple weights
- **Spacing**: Tailwind's spacing scale
- **Components**: Reusable, accessible components
- **Icons**: Custom SVG icons for plans and UI elements

## 🔧 Key Features Implementation

### Data Persistence

The form implements intelligent data persistence with the following behavior:

- **Automatic Save**: Form data is saved to localStorage on every change
- **Race Condition Prevention**: Hydration completes before saving to prevent data loss
- **Page Refresh Persistence**: Data and current step are preserved across page refreshes
- **Smart Cleanup**: localStorage is cleared when reaching the final step
- **Fresh Start**: Form starts clean on subsequent visits after completion

### Form State Management

- Context API for global state
- localStorage persistence with race condition prevention
- Optimistic updates with error handling
- Automatic data cleanup on form completion

### Validation

- Zod schemas for type-safe validation
- Real-time error display
- Custom validation rules

### Responsive Design

- Mobile-first approach
- Flexible grid layouts
- Touch-friendly interactions

## 🚀 Deployment

### Docker

```bash
docker-compose up --build
```

### Production Build

```bash
npm run build
npm run preview
```

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [React Hook Form](https://react-hook-form.com/) for form handling
- [Zod](https://zod.dev/) for schema validation
- [Tailwind CSS](https://tailwindcss.com/) for styling

---

**Built with ❤️ using React, TypeScript, and modern web technologies**
