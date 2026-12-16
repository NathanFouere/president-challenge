export const useCustomToast = () => {
  const toast = useToast();

  const showSuccess = (title: string) => {
    toast.add({
      title,
      color: 'success',
    });
  };

  const showError = (title: string) => {
    toast.add({
      title,
      color: 'error',
    });
  };

  const showInfo = (title: string) => {
    toast.add({
      title,
      color: 'info',
    });
  };

  return {
    showSuccess,
    showError,
    showInfo,
  };
};
