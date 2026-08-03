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
import { Trash2 } from 'lucide-react';

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  onConfirm: () => void;
  confirmText: string;
  cancelText: string;
}

export function DeleteConfirmationModal({
  isOpen,
  onClose,
  title,
  description,
  onConfirm,
  confirmText,
  cancelText,
}: DeleteConfirmationModalProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="bg-fondo-cards border-border-custom">
        <AlertDialogHeader>
          <div className="flex items-center justify-center text-red-500 mb-2">
            <Trash2 className="w-8 h-8" />
          </div>
          <AlertDialogTitle className="text-center text-titulos text-lg">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-center text-subtitulos">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex flex-row justify-center space-x-4">
          <AlertDialogCancel onClick={onClose} className="border-border-custom text-subtitulos hover:bg-fondo cursor-pointer">
            {cancelText}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-red-500 text-white hover:bg-red-600 focus-visible:ring-red-500 cursor-pointer"
          >
            {confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}