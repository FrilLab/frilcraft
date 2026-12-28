import { useState } from "react";
import Info from "lucide-react/icons/info";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { PlaygroundControl, PlaygroundProps, PlaygroundValue } from "../catalog/index.js";

type NumberControlDefinition = Extract<PlaygroundControl, { kind: "number" }>;

function numberError(draft: string, { min, max }: NumberControlDefinition): string | null {
  const value = Number(draft);
  if (draft.trim() === "" || !Number.isFinite(value)) return "Enter a number.";
  if (min !== undefined && max !== undefined && (value < min || value > max)) return `Enter a number from ${min} to ${max}.`;
  if (min !== undefined && value < min) return `Enter ${min} or more.`;
  if (max !== undefined && value > max) return `Enter ${max} or less.`;
  return null;
}

/** Keep an unfinished entry in the field; only valid numbers reach the component. */
function NumberControl({ id, control, value, onChange }: {
  id: string;
  control: NumberControlDefinition;
  value: PlaygroundValue;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState(String(value ?? ""));
  const error = numberError(draft, control);
  return (
    <>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        value={draft}
        min={control.min}
        max={control.max}
        step={control.step ?? "any"}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          if (!numberError(next, control)) onChange(Number(next));
        }}
      />
      {error && <p className="text-xs text-destructive" id={`${id}-error`} role="alert">{error} The preview keeps {String(value)}.</p>}
    </>
  );
}

function ControlField({ id, control, value, onChange }: {
  id: string;
  control: PlaygroundControl;
  value: PlaygroundValue;
  onChange: (value: PlaygroundValue) => void;
}) {
  const text = value === undefined ? "" : String(value);
  switch (control.kind) {
    case "textarea":
      return <Textarea id={id} value={text} rows={3} maxLength={240} onChange={(event) => onChange(event.target.value)} />;
    case "color":
      return (
        <span className="flex items-center gap-3">
          <Input id={id} className="w-14 cursor-pointer p-1" type="color" value={text} onChange={(event) => onChange(event.target.value)} />
          <span className="font-mono text-xs text-muted-foreground">{text.toUpperCase()}</span>
        </span>
      );
    case "boolean":
      return <Input id={id} className="size-5 cursor-pointer accent-primary" type="checkbox" checked={value === true} onChange={(event) => onChange(event.target.checked)} />;
    case "number":
      return <NumberControl id={id} control={control} value={value} onChange={onChange} />;
    case "select":
      return (
        <NativeSelect id={id} value={text} onChange={(event) => onChange(event.target.value)}>
          {control.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </NativeSelect>
      );
    default:
      return <Input id={id} type="text" value={text} maxLength={120} onChange={(event) => onChange(event.target.value)} />;
  }
}

/** Editable properties generated from a component's control metadata. */
export function PropertyControls({ componentId, controls, values, onChange }: {
  componentId: string;
  controls: readonly PlaygroundControl[];
  values: PlaygroundProps;
  onChange: (key: string, value: PlaygroundValue) => void;
}) {
  return (
    <div className="grid gap-5 p-4">
      {controls.filter((control) => control.when?.(values) !== false).map((control) => {
        const id = `${componentId}-${control.key}`;
        return (
          <div className="grid gap-2" key={control.key}>
            <div className="flex min-h-6 items-center gap-1">
              <label className="text-sm font-medium" htmlFor={id}>{control.label}</label>
              {control.description && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="size-6 text-muted-foreground [&_svg]:size-3.5" aria-label={`About ${control.label}`}>
                      <Info aria-hidden="true" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{control.description}</TooltipContent>
                </Tooltip>
              )}
            </div>
            <ControlField id={id} control={control} value={values[control.key]} onChange={(value) => onChange(control.key, value)} />
          </div>
        );
      })}
    </div>
  );
}
