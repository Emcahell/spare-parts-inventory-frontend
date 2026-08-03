import { Control, type FieldValues, type Path } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface SelectOption {
  id: string;
  name: string;
}

interface SelectWithCreateProps<
  TFieldValues extends FieldValues = FieldValues
> {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  label: string;
  placeholder: string;
  options: SelectOption[];
  onCreateClick: () => void;
  createButtonTitle: string;
}

export function SelectWithCreate<
  TFieldValues extends FieldValues = FieldValues
>({
  control,
  name,
  label,
  placeholder,
  options,
  onCreateClick,
  createButtonTitle,
}: SelectWithCreateProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-titulos">{label}</FormLabel>
          <div className="flex items-center space-x-2">
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger className="grow bg-fondo-cards text-subtitulos border-border-custom focus:ring-primary-blue">
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-fondo-cards border-border-custom">
                {options.map((option) => (
                  <SelectItem
                    key={option.id}
                    value={option.id}
                    className="text-subtitulos hover:bg-fondo"
                  >
                    {option.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onCreateClick}
              className="border-border-custom text-primary-blue hover:bg-primary-blue/10 cursor-pointer"
              title={createButtonTitle}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
