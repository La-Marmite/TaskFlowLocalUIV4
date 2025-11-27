import { useSpinnerNotification } from './use-spinner-notification';

export function useNotification() {
  const { showSpinner } = useSpinnerNotification();

  return {
    notify: (options: { title?: string; description?: string; variant?: string }) => {
      showSpinner(options.title || options.description);
    }
  };
}
