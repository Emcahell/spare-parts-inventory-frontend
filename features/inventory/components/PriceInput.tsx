import { Control, type FieldValues, type Path } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

interface PriceInputProps<TFieldValues extends FieldValues = FieldValues> {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  label: string;
  placeholder?: string;
}

export function PriceInput<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  placeholder = "0.00",
}: PriceInputProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-titulos">{label}</FormLabel>
          <FormControl>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-subtitulos">
                $
              </span>
              <Input
                type="text"
                placeholder={placeholder}
                className="bg-fondo-cards text-subtitulos border-border-custom focus-visible:ring-primary-blue pl-6"
                value={field.value === 0 ? "" : field.value}
                onChange={(e) => field.onChange(e.target.value)}
                onBlur={(e) => {
                  const value = parseFloat(e.target.value);
                  if (!isNaN(value)) {
                    field.onChange(value.toFixed(2));
                  } else {
                    field.onChange("0.00");
                  }
                }}
              />
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
