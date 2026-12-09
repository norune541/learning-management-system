import { useState } from 'react';
import { LogOut, UserRound } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { clearAccessToken } from '@/common/api/tokenStorage';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';

type DashboardProfilePopoverProps = {
  email: string;
};

export function DashboardProfilePopover({ email }: DashboardProfilePopoverProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const initial = email.slice(0, 1).toLocaleUpperCase('ru') || 'U';

  function signOut() {
    clearAccessToken();
    queryClient.clear();
    navigate('/', { replace: true });
  }

  return (
    <>
      <Popover>
        <PopoverTrigger
          aria-label={`Профиль ${email}`}
          render={<Button className="size-9 cursor-pointer rounded-full p-0" variant="ghost" />}
        >
          <Avatar className="size-9">
            <AvatarFallback className="bg-primary/10 text-primary">
              {initial}
            </AvatarFallback>
          </Avatar>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-72" side="bottom">
          <PopoverHeader className="flex-row items-center gap-3 p-1">
            <Avatar className="size-10">
              <AvatarFallback className="bg-primary/10 text-primary">{initial}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <PopoverTitle>Профиль</PopoverTitle>
              <PopoverDescription className="truncate">{email}</PopoverDescription>
            </div>
          </PopoverHeader>
          <div className="flex flex-col gap-2">
            <Separator />
            <Button
              className="w-full cursor-pointer justify-start"
              onClick={() => setConfirmOpen(true)}
              variant="ghost"
            >
              <LogOut data-icon="inline-start" />
              Выйти из аккаунта
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      <AlertDialog onOpenChange={setConfirmOpen} open={confirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div
              className="mb-1 grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground"
              aria-hidden="true"
            >
              <UserRound />
            </div>
            <AlertDialogTitle>Выйти из аккаунта?</AlertDialogTitle>
            <AlertDialogDescription>
              Вы сможете войти снова в любое время.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmOpen(false)}>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={signOut} variant="destructive">
              Выйти
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
