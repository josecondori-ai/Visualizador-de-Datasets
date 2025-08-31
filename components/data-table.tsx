"use client"

import { useState, useMemo, useEffect } from "react"
import { Search, Download, ChevronLeft, ChevronRight, Filter, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Papa from "papaparse"

interface DataTableProps {
  data: any[]
  columns: string[]
  onFilter: (filteredData: any[]) => void
}

export function DataTable({ data, columns, onFilter }: DataTableProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [sortColumn, setSortColumn] = useState<string | null>(null)
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({})

  // Filter and search data
  const filteredData = useMemo(() => {
    let filtered = data

    // Apply search term across all columns
    if (searchTerm) {
      filtered = filtered.filter((row) =>
        columns.some((column) =>
          String(row[column] || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
        ),
      )
    }

    // Apply column-specific filters
    Object.entries(columnFilters).forEach(([column, filterValue]) => {
      if (filterValue) {
        filtered = filtered.filter((row) =>
          String(row[column] || "")
            .toLowerCase()
            .includes(filterValue.toLowerCase()),
        )
      }
    })

    // Apply sorting
    if (sortColumn) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = a[sortColumn]
        const bVal = b[sortColumn]

        // Handle numeric sorting
        const aNum = Number(aVal)
        const bNum = Number(bVal)
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return sortDirection === "asc" ? aNum - bNum : bNum - aNum
        }

        // Handle string sorting
        const aStr = String(aVal || "").toLowerCase()
        const bStr = String(bVal || "").toLowerCase()

        if (sortDirection === "asc") {
          return aStr.localeCompare(bStr)
        } else {
          return bStr.localeCompare(aStr)
        }
      })
    }

    return filtered
  }, [data, searchTerm, sortColumn, sortDirection, columnFilters, columns])

  // Update parent component with filtered data
  useEffect(() => {
    onFilter(filteredData)
  }, [filteredData, onFilter])

  // Pagination
  const totalPages = Math.ceil(filteredData.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const paginatedData = filteredData.slice(startIndex, startIndex + pageSize)

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, columnFilters, sortColumn, sortDirection])

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortColumn(column)
      setSortDirection("asc")
    }
  }

  const handleColumnFilter = (column: string, value: string) => {
    setColumnFilters((prev) => ({
      ...prev,
      [column]: value,
    }))
  }

  const clearColumnFilter = (column: string) => {
    setColumnFilters((prev) => {
      const newFilters = { ...prev }
      delete newFilters[column]
      return newFilters
    })
  }

  const clearAllFilters = () => {
    setSearchTerm("")
    setColumnFilters({})
    setSortColumn(null)
    setSortDirection("asc")
  }

  const exportToCSV = () => {
    const csv = Papa.unparse(filteredData)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `filtered-data-${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const hasActiveFilters = searchTerm || Object.keys(columnFilters).length > 0 || sortColumn

  return (
    <div className="space-y-4">
      {/* Header with Search and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar en todas las columnas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={clearAllFilters} className="gap-2 bg-transparent">
              <X className="w-4 h-4" />
              Limpiar Filtros
            </Button>
          )}

          <Button variant="outline" size="sm" onClick={exportToCSV} className="gap-2 bg-transparent">
            <Download className="w-4 h-4" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Data Summary */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Mostrando {startIndex + 1}-{Math.min(startIndex + pageSize, filteredData.length)} de {filteredData.length}{" "}
          filas
          {filteredData.length !== data.length && ` (filtrado de ${data.length})`}
        </span>

        <div className="flex items-center gap-2">
          <span>Filas por página:</span>
          <Select value={pageSize.toString()} onValueChange={(value) => setPageSize(Number(value))}>
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {columns.map((column) => (
                  <th key={column} className="text-left p-4 font-medium">
                    <div className="space-y-2">
                      {/* Column Header with Sort */}
                      <button
                        onClick={() => handleSort(column)}
                        className="flex items-center gap-2 hover:text-primary transition-colors"
                      >
                        <span className="capitalize">{column.replace(/[_-]/g, " ")}</span>
                        {sortColumn === column && (
                          <span className="text-xs">{sortDirection === "asc" ? "↑" : "↓"}</span>
                        )}
                      </button>

                      {/* Column Filter */}
                      <div className="relative">
                        <Filter className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground w-3 h-3" />
                        <Input
                          placeholder={`Filtrar ${column}...`}
                          value={columnFilters[column] || ""}
                          onChange={(e) => handleColumnFilter(column, e.target.value)}
                          className="text-xs h-7 pl-7 pr-7"
                        />
                        {columnFilters[column] && (
                          <button
                            onClick={() => clearColumnFilter(column)}
                            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((row, index) => (
                <tr key={index} className="border-b border-border hover:bg-muted/25 transition-colors">
                  {columns.map((column) => (
                    <td key={column} className="p-4 text-sm">
                      <div className="max-w-xs truncate" title={String(row[column] || "")}>
                        {row[column] !== null && row[column] !== undefined ? (
                          String(row[column])
                        ) : (
                          <span className="text-muted-foreground italic">null</span>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Página {currentPage} de {totalPages}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="gap-1"
            >
              Siguiente
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredData.length === 0 && (
        <Card className="p-12 text-center">
          <div className="space-y-2">
            <p className="text-lg font-medium text-muted-foreground">No se encontraron datos</p>
            <p className="text-sm text-muted-foreground">
              {hasActiveFilters
                ? "Intenta ajustar tu búsqueda o criterios de filtro"
                : "Sube un conjunto de datos para comenzar"}
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}
