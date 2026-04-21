import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageIcon, X } from "lucide-react";
import { MediaPicker } from "./MediaPicker";

export function ImageField({
  value, onChange, label,
}: { value: string | null | undefined; onChange: (v: string | null) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      {label && <label className="text-sm font-medium">{label}</label>}
      <div className="flex gap-2 items-start">
        <div className="w-32 h-24 rounded-md border border-border bg-muted overflow-hidden flex items-center justify-center shrink-0">
          {value ? <img src={value} alt="" className="w-full h-full object-cover" /> :
            <ImageIcon size={20} className="text-muted-foreground" />}
        </div>
        <div className="flex-1 space-y-2">
          <Input value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} placeholder="Paste URL or pick from library" />
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>Pick from library</Button>
            {value && <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)}><X size={14}/></Button>}
          </div>
        </div>
      </div>
      <MediaPicker open={open} onOpenChange={setOpen} onPick={(url) => onChange(url)} />
    </div>
  );
}