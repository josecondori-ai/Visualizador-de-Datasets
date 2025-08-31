"use client"

import { useState } from "react"
import { Download, FileText, Database, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import Papa from "papaparse"

interface ExportPanelProps {
  data: any[]
  filteredData: any[]
  columns: string[]
  chartType: "bar" | "line" | "scatter"
}

export function ExportPanel({ data, filteredData, columns, chartType }: ExportPanelProps) {
  const [exportFormat, setExportFormat] = useState<"csv" | "json" | "tsv">("csv")
  const [includeHeaders, setIncludeHeaders] = useState(true)
  const [useFilteredData, setUseFilteredData] = useState(true)

  const exportData = () => {
    const dataToExport = useFilteredData ? filteredData : data
    const timestamp = new Date().toISOString().split("T")[0]
    const filename = `dataset-${useFilteredData ? "filtered" : "full"}-${timestamp}`

    if (exportFormat === "csv") {
      const csv = Papa.unparse(dataToExport, {
        header: includeHeaders,
      })
      downloadFile(csv, `${filename}.csv`, "text/csv")
    } else if (exportFormat === "json") {
      const json = JSON.stringify(dataToExport, null, 2)
      downloadFile(json, `${filename}.json`, "application/json")
    } else if (exportFormat === "tsv") {
      const tsv = Papa.unparse(dataToExport, {
        header: includeHeaders,
        delimiter: "\t",
      })
      downloadFile(tsv, `${filename}.tsv`, "text/tab-separated-values")
    }
  }

  const exportDataSummary = () => {
    const dataToAnalyze = useFilteredData ? filteredData : data
    const summary = {
      metadata: {
        totalRows: dataToAnalyze.length,
        totalColumns: columns.length,
        exportDate: new Date().toISOString(),
        chartType: chartType,
        isFiltered: useFilteredData,
      },
      columns: columns.map((col) => {
        const values = dataToAnalyze.map((row) => row[col]).filter((val) => val !== null && val !== undefined)
        const numericValues = values.filter((val) => !isNaN(Number(val))).map(Number)

        return {
          name: col,
          type: numericValues.length > values.length * 0.8 ? "numeric" : "categorical",
          totalValues: values.length,
          uniqueValues: new Set(values).size,
          nullValues: dataToAnalyze.length - values.length,
          ...(numericValues.length > 0 && {
            statistics: {
              min: Math.min(...numericValues),
              max: Math.max(...numericValues),
              mean: numericValues.reduce((a, b) => a + b, 0) / numericValues.length,
              median: numericValues.sort((a, b) => a - b)[Math.floor(numericValues.length / 2)],
            },
          }),
        }
      }),
    }

    const json = JSON.stringify(summary, null, 2)
    downloadFile(json, `dataset-summary-${new Date().toISOString().split("T")[0]}.json`, "application/json")
  }

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", filename)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const getFormatIcon = () => {
    switch (exportFormat) {
      case "csv":
        return <FileText className="w-4 h-4" />
      case "json":
        return <Database className="w-4 h-4" />
      case "tsv":
        return <FileText className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Download className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Opciones de Exportación</h3>
        </div>

        {/* Export Format Selection */}
        <div className="space-y-3">
          <label className="block text-sm font-medium">Formato de Exportación</label>
          <Select value={exportFormat} onValueChange={(value) => setExportFormat(value as any)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="csv">CSV (Separado por Comas)</SelectItem>
              <SelectItem value="json">JSON (Objeto JavaScript)</SelectItem>
              <SelectItem value="tsv">TSV (Separado por Tabulaciones)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Export Options */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <label className="text-sm font-medium">Usar Datos Filtrados</label>
              <p className="text-xs text-muted-foreground">
                Exportar solo las filas filtradas actualmente ({filteredData.length} filas)
              </p>
            </div>
            <Switch checked={useFilteredData} onCheckedChange={setUseFilteredData} />
          </div>

          {(exportFormat === "csv" || exportFormat === "tsv") && (
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <label className="text-sm font-medium">Incluir Encabezados</label>
                <p className="text-xs text-muted-foreground">Agregar nombres de columnas como primera fila</p>
              </div>
              <Switch checked={includeHeaders} onCheckedChange={setIncludeHeaders} />
            </div>
          )}
        </div>

        <Separator />

        {/* Export Actions */}
        <div className="space-y-3">
          <Button onClick={exportData} className="w-full gap-2">
            {getFormatIcon()}
            Exportar Datos ({useFilteredData ? filteredData.length : data.length} filas)
          </Button>

          <Button variant="outline" onClick={exportDataSummary} className="w-full gap-2 bg-transparent">
            <Settings className="w-4 h-4" />
            Exportar Resumen de Datos
          </Button>
        </div>

        {/* Export Info */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p>• Las exportaciones incluyen todas las columnas seleccionadas</p>
          <p>• El resumen incluye estadísticas de columnas y metadatos</p>
          <p>• Los gráficos se pueden exportar individualmente desde el panel de gráficos</p>
        </div>
      </div>
    </Card>
  )
}
