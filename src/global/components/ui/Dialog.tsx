'use client'

import * as React from 'react'
import { cn } from '@/global/utils/cn'
import { X } from 'lucide-react'

interface DialogProps {
  open?: boolean
  onClose?: () => void
  onOpenChange?: (open: boolean) => void
  title?: string
  children?: React.ReactNode
  className?: string
  /** Ancho máximo del diálogo. Por defecto 'lg' (32rem) */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full'
  /** Altura del diálogo. Puede ser un valor en porcentaje (ej: '50%') o en píxeles (ej: '300px'). Por defecto '80%' */
  height?: string
  /** Padding del contenido en unidades de 0.25rem. Por defecto 6 (1.5rem) */
  padding?: number
  /** Centrar verticalmente el diálogo. Por defecto true */
  centerVertically?: boolean
  /** Deshabilitar el scroll en el diálogo. Por defecto false */
  noScroll?: boolean
  /** Mostrar botón X para cerrar el diálogo. Por defecto true */
  showCloseButton?: boolean
}

const maxWidthClasses = {
  sm: 'max-w-sm',    // 24rem
  md: 'max-w-md',    // 28rem
  lg: 'max-w-lg',    // 32rem
  xl: 'max-w-xl',    // 36rem
  '2xl': 'max-w-2xl', // 42rem
  '3xl': 'max-w-3xl', // 48rem
  '4xl': 'max-w-4xl', // 56rem
  '5xl': 'max-w-5xl', // 64rem
  'full': 'max-w-full'
}

export function Dialog({
  open = false,
  onClose,
  onOpenChange,
  title,
  children,
  className,
  maxWidth = 'lg',
  height = '80%',
  padding = 6,
  centerVertically = true,
  noScroll = false,
  showCloseButton = true
}: DialogProps) {
  // Referencia para hacer seguimiento si este es un cierre programático
  const isClosing = React.useRef(false);
  
  // Cerrar el diálogo de manera unificada
  const closeDialog = React.useCallback(() => {
    // Marcar que estamos cerrando programáticamente para evitar doble llamadas
    isClosing.current = true;
    
    // Llamar ambas funciones si están disponibles
    if (onClose) {
      onClose();
    }
    
    if (onOpenChange) {
      onOpenChange(false);
    }
    
    // Restaurar la bandera después de un breve retraso
    setTimeout(() => {
      isClosing.current = false;
    }, 100);
  }, [onClose, onOpenChange]);
  
  // Cerrar al presionar Escape
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open && !isClosing.current) {
        closeDialog();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, closeDialog]);

  // Prevenir scroll del body cuando el diálogo está abierto
  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = noScroll ? 'hidden' : 'unset';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open, noScroll]);

  // Si el diálogo no está abierto, no renderizar nada
  if (!open) return null;
  
  // Manejar clic en el overlay para cerrar
  const handleOverlayClick = (e: React.MouseEvent) => {
    // Solo cerrar si el clic fue directamente en el overlay
    if (e.target === e.currentTarget && !isClosing.current) {
      closeDialog();
    }
  };
  
  return (
    <div className="fixed inset-0 z-50">
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-background/80 backdrop-blur-sm" 
        onClick={handleOverlayClick}
      />
      
      {/* Dialog Content */}
      <div className={cn(
        'fixed left-[50%] z-50 grid w-full translate-x-[-50%] gap-4 border bg-background shadow-lg duration-200 sm:rounded-lg',
        maxWidthClasses[maxWidth],
        centerVertically ? 'top-[50%] translate-y-[-50%]' : 'top-8',
        noScroll ? 'overflow-hidden' : 'overflow-auto',
        className
      )}
        style={{
          height: height,
          padding: `${padding * 0.25}rem`
        }}
        onClick={(e) => e.stopPropagation()} // Prevenir que clics en el contenido cierren el diálogo
      >
        {/* Header */}
        {title && (
          <div className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold leading-none tracking-tight">
              {title}
            </h2>
            {showCloseButton && (
              <button
                type="button"
                onClick={closeDialog}
                className="rounded-full p-1 hover:bg-accent/50 transition-colors cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {!title && showCloseButton && (
          <button
            type="button"
            onClick={closeDialog}
            className="absolute right-4 top-4 rounded-full p-1 hover:bg-accent/50 transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {/* Content */}
        <div className="relative">
          {children}
        </div>
      </div>
    </div>
  );
}

export const DialogContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('grid gap-4', className)}
    {...props}
  >
    {children}
  </div>
))
DialogContent.displayName = 'DialogContent'

export const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex flex-col space-y-1.5 text-center sm:text-left',
      className
    )}
    {...props}
  />
)
DialogHeader.displayName = 'DialogHeader'

export const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2',
      className
    )}
    {...props}
  />
)
DialogFooter.displayName = 'DialogFooter'

export const DialogTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }
>(({ onClick, children, ...props }, ref) => (
  <button
    type="button"
    ref={ref}
    onClick={onClick}
    {...props}
  >
    {children}
  </button>
))
DialogTrigger.displayName = 'DialogTrigger'

export const DialogTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn(
      'text-lg font-semibold leading-none tracking-tight',
      className
    )}
    {...props}
  />
))
DialogTitle.displayName = 'DialogTitle'

export const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
))
DialogDescription.displayName = 'DialogDescription'