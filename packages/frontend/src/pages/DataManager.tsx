import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Database, Table, ChevronRight } from "lucide-react";
import { Card } from "../components/shared/Card";
import { dataApi } from "../api/client";

interface TableInfo {
  name: string;
  displayName: string;
  count: number;
  columns: string[];
}

interface TableData {
  name: string;
  columns: string[];
  rows: Record<string, any>[];
  count: number;
}

export function DataManager() {
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  const { data: tables } = useQuery({
    queryKey: ["data-tables"],
    queryFn: async () => {
      const res = await dataApi.tables();
      return (res.data ?? []) as TableInfo[];
    },
  });

  const { data: tableData, isLoading: isLoadingData } = useQuery({
    queryKey: ["data-table", selectedTable],
    queryFn: async () => {
      if (!selectedTable) return null;
      const res = await dataApi.tableData(selectedTable);
      return res.data as TableData;
    },
    enabled: !!selectedTable,
  });

  const formatCellValue = (value: any): string => {
    if (value === null || value === undefined) return "—";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (Array.isArray(value)) return JSON.stringify(value);
    if (typeof value === "object") return JSON.stringify(value);
    const str = String(value);
    return str.length > 100 ? str.slice(0, 100) + "…" : str;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Database className="w-6 h-6 text-neon-purple" />
        <h1 className="text-2xl font-bold font-mono text-neon-cyan">
          Data Manager
        </h1>
      </div>

      {/* Table selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tables?.map((table) => (
          <button
            key={table.name}
            onClick={() => setSelectedTable(table.name)}
            className={`text-left transition-all ${
              selectedTable === table.name
                ? "ring-1 ring-neon-cyan"
                : ""
            }`}
          >
            <Card glow={selectedTable === table.name}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Table className="w-5 h-5 text-neon-cyan" />
                  <div>
                    <h3 className="font-semibold text-sm">
                      {table.displayName}
                    </h3>
                    <p className="text-xs text-gray-500 font-mono">
                      {table.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono text-neon-purple">
                    {table.count} rows
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </div>
              </div>
            </Card>
          </button>
        ))}
      </div>

      {/* Table data */}
      {selectedTable && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold font-mono text-neon-cyan">
              {tables?.find((t) => t.name === selectedTable)?.displayName ??
                selectedTable}
            </h2>
            <span className="text-xs text-gray-500 font-mono">
              {tableData?.count ?? 0} records
            </span>
          </div>

          {isLoadingData ? (
            <p className="text-gray-500 text-center py-8">Loading...</p>
          ) : !tableData || tableData.rows.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No data in this table.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-cyber-border">
                    {tableData.columns.map((col) => (
                      <th
                        key={col}
                        className="text-left px-3 py-2 text-xs text-gray-500 uppercase tracking-wider font-mono whitespace-nowrap"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableData.rows.map((row, i) => (
                    <tr
                      key={row.id ?? i}
                      className="border-b border-cyber-border/50 hover:bg-white/5 transition-colors"
                    >
                      {tableData.columns.map((col) => (
                        <td
                          key={col}
                          className="px-3 py-2 text-gray-300 font-mono text-xs whitespace-nowrap max-w-[300px] overflow-hidden text-ellipsis"
                          title={String(row[col] ?? "")}
                        >
                          {formatCellValue(row[col])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
