import type { ReactNode } from 'react';

export type AuthLayoutProps = {
  title: string;
  description: string;
  activeRoute: 'login' | 'signup';
  children: ReactNode;
};
