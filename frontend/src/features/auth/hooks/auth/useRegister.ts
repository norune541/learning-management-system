import { useMutation, useQueryClient } from '@tanstack/react-query';
import { register } from '@/common/api/authApi';
import { setAccessToken } from '@/common/api/tokenStorage';

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: register,
    onSuccess: ({ accessToken }) => {
      setAccessToken(accessToken);
      queryClient.removeQueries({ queryKey: ['currentUser'] });
    },
  });
}
