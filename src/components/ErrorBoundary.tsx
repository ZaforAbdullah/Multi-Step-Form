import React from 'react';
import { Button } from '@/components/ui/Button';

interface State {
  hasError: boolean;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, State> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: unknown) {
    // Reference instance (this.props) to satisfy eslint class-methods-use-this rule intentionally.
    const boundaryContext = { childCount: React.Children.count(this.props.children) };
    console.error('ErrorBoundary caught an error:', error, info, boundaryContext);
  }

  static handleReload(): void {
    window.location.reload();
  }

  render() {
    const { hasError } = this.state;
    const { children } = this.props;

    if (hasError) {
      return (
        <div className='min-h-screen flex items-center justify-center p-8'>
          <div className='max-w-lg bg-white rounded-lg p-8 shadow'>
            <h2 className='text-xl font-bold mb-4'>Something went wrong</h2>
            <p className='text-neutral-gray mb-6'>
              An unexpected error occurred. You can reload the page to try again.
            </p>
            <div className='flex gap-3'>
              <Button onClick={ErrorBoundary.handleReload} variant='primary'>
                Reload page
              </Button>
              <Button onClick={() => window.location.assign('/')} variant='secondary'>
                Go home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return children;
  }
}

export default ErrorBoundary;
