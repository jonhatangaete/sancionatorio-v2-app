'use client'

import * as React from 'react'
import { Dialog, DialogContent } from './Dialog'
import { Button } from './Button'

interface ConfirmationDialogProps {
  /**
   * Si el diálogo está abierto o no
   */
  open: boolean

  /**
   * Función para cerrar el diálogo
   */
  onClose: () => void

  /**
   * Función a ejecutar cuando se confirma la acción
   */
  onConfirm: () => void

  /**
   * Título del diálogo
   * @default '¿Estás seguro?'
   */
  title?: string

  /**
   * Mensaje o contenido del diálogo
   * @default 'Esta acción no se puede deshacer.'
   */
  message?: React.ReactNode

  /**
   * Descripción del diálogo (alias para message)
   */
  description?: React.ReactNode

  /**
   * Texto del botón de confirmación
   * @default 'Confirmar'
   */
  confirmText?: string

  /**
   * Texto del botón de cancelación
   * @default 'Cancelar'
   */
  cancelText?: string

  /**
   * Variante del botón de confirmación
   * @default 'destructive'
   */
  confirmVariant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'

  /**
   * Variante del botón de cancelación
   * @default 'outline'
   */
  cancelVariant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'

  /**
   * Clase CSS personalizada para el diálogo
   */
  className?: string

  /**
   * Ancho máximo del diálogo
   * @default 'sm'
   */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full'

  /**
   * Indica si la acción de confirmación está cargando
   * @default false
   */
  isLoading?: boolean

  /**
   * Icono a mostrar junto al título
   */
  icon?: React.ReactNode
}

export function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  title = '¿Estás seguro?',
  message = 'Esta acción no se puede deshacer.',
  description, // Se usa description si está presente, de lo contrario message
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  confirmVariant = 'destructive',
  cancelVariant = 'outline',
  className,
  isLoading = false,
  icon
}: ConfirmationDialogProps) {

  // Determinar el mensaje a mostrar
  const displayMessage = description !== undefined ? description : message;

  // Lógica para determinar el color del botón de confirmación basado en el texto
  const getConfirmVariant = () => {
    if (confirmText.toLowerCase().includes('activar')) {
      return 'default'; // Verde para activar
    } else if (confirmText.toLowerCase().includes('desactivar')) {
      return 'destructive'; // Rojo para desactivar
    }
    return confirmVariant; // Usar la variante por defecto si no coincide
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="2xl"
      className={`overflow-hidden ${className || ''}`}
      showCloseButton={false}
      noScroll={true}
      height="auto"
    >
      <DialogContent className="p-0 overflow-hidden">
        <div className="flex flex-col h-full">
          {/* Cabecera con título y botones */}
          <div className="shrink-0 pb-2 mb-2 border-b flex items-center justify-between">
            <div className="flex items-center p-4">
              {icon && <span className="mr-2">{icon}</span>}
              <h2 className="text-lg font-semibold">
                {title}
              </h2>
            </div>
            <div className="flex items-center gap-3 p-4">
              <Button
                type="button"
                variant={cancelVariant}
                onClick={onClose}
                disabled={isLoading}
                size="sm"
              >
                {cancelText}
              </Button>
              <Button
                type="button"
                variant={getConfirmVariant()} // Usar la variante de color determinada
                onClick={() => {
                  onConfirm();
                  onClose(); // Asegurarse de cerrar el diálogo después de confirmar
                }}
                disabled={isLoading}
                size="sm"
              >
                {confirmText}
              </Button>
            </div>
          </div>

          {/* Contenido */}
          <div className="overflow-auto p-6" style={{ maxHeight: 'calc(80vh - 120px)' }}>
            {typeof displayMessage === 'string' ? <p>{displayMessage}</p> : displayMessage}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ConfirmationDialog;