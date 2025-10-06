
"use client";

import React, { useState, ReactNode } from "react";
import { cn } from "@/global/utils/cn";

interface CollapsibleProps {
  children: ReactNode;
  open?: boolean;
  onToggle?: (isOpen: boolean) => void;
  className?: string;
}

interface CollapsibleTriggerProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

interface CollapsibleContentProps {
  children: ReactNode;
  className?: string;
  isOpen?: boolean;
}

export function Collapsible({ 
  children, 
  open: controlledOpen, 
  onToggle, 
  className 
}: CollapsibleProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  
  const handleToggle = () => {
    if (controlledOpen === undefined) {
      setInternalOpen(!internalOpen);
    }
    onToggle?.(!isOpen);
  };

  return (
    <div className={cn("space-y-2", className)}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          if (child.type === CollapsibleTrigger) {
            return React.cloneElement(child, { onClick: handleToggle } as any);
          }
          if (child.type === CollapsibleContent) {
            return React.cloneElement(child, { isOpen } as any);
          }
        }
        return child;
      })}
    </div>
  );
}

function CollapsibleTrigger({ children, className, onClick, ...props }: CollapsibleTriggerProps & { onClick?: () => void }) {
  return (
    <div 
      className={cn("cursor-pointer", className)}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}

function CollapsibleContent({ children, className, isOpen }: CollapsibleContentProps & { isOpen?: boolean }) {
  if (!isOpen) return null;
  
  return (
    <div className={cn("space-y-2", className)}>
      {children}
    </div>
  );
}

// Attach sub-components to main component
Collapsible.Trigger = CollapsibleTrigger;
Collapsible.Content = CollapsibleContent;

export { CollapsibleTrigger, CollapsibleContent };
