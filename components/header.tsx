"use client"

import { Moon, Sun, BarChart3, TrendingUp } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function Header() {
  const { theme, setTheme } = useTheme()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative flex items-center justify-center w-10 h-10">
            <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent rounded-xl rotate-3"></div>
            <div className="relative flex items-center justify-center w-10 h-10 bg-background border-2 border-primary rounded-lg shadow-sm">
              <div className="flex items-center space-x-0.5">
                <BarChart3 className="w-3 h-3 text-primary" />
                <TrendingUp className="w-3 h-3 text-accent" />
              </div>
            </div>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Visualizador de Datos</h1>
            <p className="text-xs text-muted-foreground">Análisis de Datos Simplificado</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="w-9 h-9 p-0"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Cambiar tema</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
