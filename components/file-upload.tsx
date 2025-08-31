"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Upload, FileText, Database, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Papa from "papaparse"

interface FileUploadProps {
  onDataLoad: (data: any[], columns: string[]) => void
}

export function FileUpload({ onDataLoad }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  // Demo dataset for quick testing
  const loadDemoData = () => {
    const demoData = [
      { name: "Product A", sales: 120, revenue: 2400, category: "Electronics" },
      { name: "Product B", sales: 98, revenue: 1960, category: "Clothing" },
      { name: "Product C", sales: 86, revenue: 1720, category: "Electronics" },
      { name: "Product D", sales: 145, revenue: 2900, category: "Home" },
      { name: "Product E", sales: 67, revenue: 1340, category: "Clothing" },
      { name: "Product F", sales: 203, revenue: 4060, category: "Electronics" },
      { name: "Product G", sales: 134, revenue: 2680, category: "Home" },
      { name: "Product H", sales: 89, revenue: 1780, category: "Clothing" },
    ]

    const columns = Object.keys(demoData[0])
    onDataLoad(demoData, columns)
    setFileName("Demo Dataset (Sales Data)")
    setError(null)
  }

  const parseCSV = (file: File) => {
    return new Promise<{ data: any[]; columns: string[] }>((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header) => header.trim(),
        complete: (results) => {
          if (results.errors.length > 0) {
            reject(new Error(`CSV parsing error: ${results.errors[0].message}`))
            return
          }

          const data = results.data as any[]
          if (data.length === 0) {
            reject(new Error("CSV file is empty"))
            return
          }

          const columns = Object.keys(data[0])
          resolve({ data, columns })
        },
        error: (error) => {
          reject(new Error(`Failed to parse CSV: ${error.message}`))
        },
      })
    })
  }

  const parseJSON = (file: File): Promise<{ data: any[]; columns: string[] }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = (e) => {
        try {
          const content = e.target?.result as string
          const parsed = JSON.parse(content)

          // Check if it's an array of objects
          if (!Array.isArray(parsed)) {
            reject(new Error("JSON must be an array of objects"))
            return
          }

          if (parsed.length === 0) {
            reject(new Error("JSON array is empty"))
            return
          }

          // Check if all items are objects
          if (!parsed.every((item) => typeof item === "object" && item !== null)) {
            reject(new Error("All items in JSON array must be objects"))
            return
          }

          // Get all unique keys from all objects
          const allKeys = new Set<string>()
          parsed.forEach((item) => {
            Object.keys(item).forEach((key) => allKeys.add(key))
          })

          const columns = Array.from(allKeys)
          resolve({ data: parsed, columns })
        } catch (error) {
          reject(new Error("Invalid JSON format"))
        }
      }

      reader.onerror = () => {
        reject(new Error("Failed to read file"))
      }

      reader.readAsText(file)
    })
  }

  const handleFile = async (file: File) => {
    setIsLoading(true)
    setError(null)
    setFileName(file.name)

    try {
      const fileExtension = file.name.split(".").pop()?.toLowerCase()
      let result: { data: any[]; columns: string[] }

      if (fileExtension === "csv") {
        result = await parseCSV(file)
      } else if (fileExtension === "json") {
        result = await parseJSON(file)
      } else {
        throw new Error("Unsupported file format. Please upload CSV or JSON files.")
      }

      onDataLoad(result.data, result.columns)
    } catch (error) {
      setError(error instanceof Error ? error.message : "An unknown error occurred")
      setFileName(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFile(files[0])
    }
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold text-foreground">Sube tu Conjunto de Datos</h2>
        <p className="text-muted-foreground">
          Compatible con archivos CSV y JSON. Arrastra y suelta o haz clic para explorar.
        </p>
      </div>

      {/* File Upload Area */}
      <Card
        className={`relative border-2 border-dashed transition-colors duration-200 ${
          isDragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="p-12 text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
              <Upload className="w-8 h-8 text-primary" />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-lg font-medium text-foreground">
              {isLoading ? "Procesando archivo..." : "Suelta tu archivo aquí"}
            </p>
            <p className="text-sm text-muted-foreground">o haz clic para explorar tus archivos</p>
          </div>

          <div className="flex justify-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <FileText className="w-4 h-4" />
              CSV
            </div>
            <div className="flex items-center gap-1">
              <Database className="w-4 h-4" />
              JSON
            </div>
          </div>

          <input
            type="file"
            accept=".csv,.json"
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isLoading}
          />
        </div>
      </Card>

      {/* Demo Data Button */}
      <div className="text-center">
        <Button variant="outline" onClick={loadDemoData} disabled={isLoading} className="gap-2 bg-transparent">
          <Database className="w-4 h-4" />
          Cargar Datos de Demostración
        </Button>
      </div>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Success Display */}
      {fileName && !error && (
        <Alert>
          <FileText className="h-4 w-4" />
          <AlertDescription>
            Cargado exitosamente: <strong>{fileName}</strong>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
