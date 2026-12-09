import { useMutation, useQueryClient } from '@tanstack/react-query';
import { login } from '@/common/api/authApi';
import { setAccessToken } from '@/common/api/tokenStorage';

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: ({ accessToken }) => {
      setAccessToken(accessToken);
      queryClient.removeQueries({ queryKey: ['currentUser'] });
    },
  });
}
