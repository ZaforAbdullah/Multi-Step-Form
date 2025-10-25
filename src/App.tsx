import { MultiStepForm } from '@/features/multi-step-form/components/MultiStepForm';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const App = () => (
  <ErrorBoundary>
    <div className='min-h-screen bg-neutral-alabaster'>
      <main role='main'>
        <MultiStepForm />
      </main>
    </div>
  </ErrorBoundary>
);

export default App;
