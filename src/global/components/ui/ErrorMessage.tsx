
import React from 'react';

interface ErrorMessageProps {
  mensaje?: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ mensaje }) => {
  if (!mensaje) return null;

  return (
    <div className="mt-1">
      <p className="text-sm text-red-600 font-medium">{mensaje}</p>
    </div>
  );
};

export default ErrorMessage;
