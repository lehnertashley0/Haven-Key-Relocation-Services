import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function FieldSelect({ value, onChange, options, placeholder, id }) {
  return (
    <Select value={value ? String(value) : ""} onValueChange={onChange}>
      <SelectTrigger
        id={id}
        className="h-11 rounded-xl border-border/80 bg-ivory/60 text-[13px] text-ink"
      >
        <SelectValue placeholder={placeholder || "Select"} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => {
          const itemValue = typeof option === "string" ? option : option.value;
          const itemLabel = typeof option === "string" ? option : option.label;
          return (
            <SelectItem key={itemValue} value={String(itemValue)}>
              {itemLabel}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}