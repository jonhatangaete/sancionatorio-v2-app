import * as React from "react";
import { DayPicker } from "react-day-picker";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import "react-day-picker/style.css";

interface DatePickerProps {
  selectedDate?: Date | null;
  onDateChange: (date: string | null) => void;
  disabledDates: any;
}

export default function DatePicker({
  selectedDate,
  onDateChange,
  disabledDates,
}: DatePickerProps) {
  const [selected, setSelected] = React.useState<Date | undefined>(
    selectedDate || undefined,
  );

  const currentDate = new Date();

  const handleSelect = (date: Date | undefined) => {
    setSelected(date);
    if (date) {
      const formatted = format(date, "yyyy-MM-dd");
      onDateChange(formatted);
    } else {
      onDateChange(null);
    }
  };

  return (
    <div className="p-4 border rounded-lg shadow-sm bg-white dark:bg-gray-800">
      <DayPicker
        mode="single"
        animate={true}
        locale={es}
        selected={selected}
        onSelect={handleSelect}
        disabled={disabledDates}
        defaultMonth={currentDate}
        captionLayout="dropdown"
        fromYear={1990}
        toYear={currentDate.getFullYear()}
        className="!text-sm"
      />
      {selected && (
        <p className="mt-2 text-sm text-gray-600 dark:text-white">
          Fecha seleccionada: {format(selected, "dd/MM/yyyy")}
        </p>
      )}
    </div>
  );
}
