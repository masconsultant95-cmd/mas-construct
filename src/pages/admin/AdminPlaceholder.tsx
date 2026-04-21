import { Card } from "@/components/ui/card";
import { Construction } from "lucide-react";

export default function AdminPlaceholder({ title }: { title: string }) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{title}</h1>
      <Card className="p-10 text-center">
        <Construction className="mx-auto text-primary" size={36} />
        <h2 className="mt-4 text-lg font-semibold">Coming in Phase 2</h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
          The full CRUD interface for this module will be built next. Database tables and security policies are already in place.
        </p>
      </Card>
    </div>
  );
}