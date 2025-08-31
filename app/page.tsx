"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { FileUpload } from "@/components/file-upload"
import { DataTable } from "@/components/data-table"
import { ChartVisualization } from "@/components/chart-visualization"
import { ExportPanel } from "@/components/export-panel"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function DatasetVisualizer() {
  const [data, setData] = useState<any[]>([])
  const [columns, setColumns] = useState<string[]>([])
  const [filteredData, setFilteredData] = useState<any[]>([])
  const [chartType, setChartType] = useState<"bar" | "line" | "scatter">("bar")

  const handleDataLoad = (parsedData: any[], parsedColumns: string[]) => {
    setData(parsedData)
    setColumns(parsedColumns)
    setFilteredData(parsedData)
  }

  const handleDataFilter = (filtered: any[]) => {
    setFilteredData(filtered)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-foreground text-balance">Visualizador de Datos</h1>
            <p className="text-xl text-muted-foreground text-pretty max-w-2xl mx-auto">
              Sube tus archivos CSV o JSON y transfórmalos en visualizaciones hermosas e interactivas
            </p>
          </div>

          {/* File Upload Section */}
          <Card className="p-6">
            <FileUpload onDataLoad={handleDataLoad} />
          </Card>

          {/* Main Dashboard */}
          {data.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Panel - Controls */}
              <div className="lg:col-span-1 space-y-6">
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Controles de Gráfico</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Tipo de Gráfico</label>
                      <Select value={chartType} onValueChange={(value) => setChartType(value as any)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bar">Gráfico de Barras</SelectItem>
                          <SelectItem value="line">Gráfico de Líneas</SelectItem>
                          <SelectItem value="scatter">Gráfico de Dispersión</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Resumen de Datos</h3>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-medium">Total de Filas:</span> {data.length}
                    </p>
                    <p>
                      <span className="font-medium">Columnas:</span> {columns.length}
                    </p>
                    <p>
                      <span className="font-medium">Filas Filtradas:</span> {filteredData.length}
                    </p>
                  </div>
                </Card>

                <ExportPanel data={data} filteredData={filteredData} columns={columns} chartType={chartType} />
              </div>

              {/* Right Panel - Data and Charts */}
              <div className="lg:col-span-2 space-y-6">
                <Card className="p-6">
                  <DataTable data={data} columns={columns} onFilter={handleDataFilter} />
                </Card>

                <Card className="p-6">
                  <ChartVisualization data={filteredData} columns={columns} chartType={chartType} />
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
