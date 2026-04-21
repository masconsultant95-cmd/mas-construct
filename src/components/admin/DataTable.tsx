import { ReactNode } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2 } from "lucide-react";

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => ReactNode;
  className?: string;
}

export function DataTable<T extends { id: string }>({
  rows, columns, loading, empty, onRowClick, actions,
}: {
  rows: T[];
  columns: Column<T>[];
  loading?: boolean;
  empty?: string;
  onRowClick?: (row: T) => void;
  actions?: (row: T) => ReactNode;
}) {
  return (
    <div className="rounded-md border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((c) => <TableHead key={c.key} className={c.className}>{c.header}</TableHead>)}
            {actions && <TableHead className="text-right w-[1%]">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow><TableCell colSpan={columns.length + (actions ? 1 : 0)} className="text-center py-12">
              <Loader2 className="animate-spin inline" size={18} />
            </TableCell></TableRow>
          ) : rows.length === 0 ? (
            <TableRow><TableCell colSpan={columns.length + (actions ? 1 : 0)} className="text-center py-12 text-sm text-muted-foreground">
              {empty ?? "No records yet."}
            </TableCell></TableRow>
          ) : rows.map((row) => (
            <TableRow
              key={row.id}
              className={onRowClick ? "cursor-pointer" : ""}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((c) => (
                <TableCell key={c.key} className={c.className}>
                  {c.render ? c.render(row) : (row as any)[c.key]}
                </TableCell>
              ))}
              {actions && (
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-1">{actions(row)}</div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}