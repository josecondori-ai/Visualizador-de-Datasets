"use client"

import { useEffect, useRef, useState } from "react"
import * as d3 from "d3"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { BarChart3, LineChart, Scale3D as Scatter3D, Download } from "lucide-react"

interface ChartVisualizationProps {
  data: any[]
  columns: string[]
  chartType: "bar" | "line" | "scatter"
}

export function ChartVisualization({ data, columns, chartType }: ChartVisualizationProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [xColumn, setXColumn] = useState<string>("")
  const [yColumn, setYColumn] = useState<string>("")
  const [colorColumn, setColorColumn] = useState<string>("")
  const margin = { top: 20, right: 80, bottom: 60, left: 80 }

  // Auto-select appropriate columns on data change
  useEffect(() => {
    if (columns.length > 0 && !xColumn) {
      setXColumn(columns[0])
    }
    if (columns.length > 1 && !yColumn) {
      // Try to find a numeric column for Y axis
      const numericColumn = columns.find((col) => {
        const sample = data.find((row) => row[col] !== null && row[col] !== undefined)
        return sample && !isNaN(Number(sample[col]))
      })
      setYColumn(numericColumn || columns[1])
    }
  }, [columns, data, xColumn, yColumn])

  const getNumericColumns = () => {
    return columns.filter((col) => {
      const sample = data.find((row) => row[col] !== null && row[col] !== undefined)
      return sample && !isNaN(Number(sample[col]))
    })
  }

  const getCategoricalColumns = () => {
    return columns.filter((col) => {
      const sample = data.find((row) => row[col] !== null && row[col] !== undefined)
      return sample && isNaN(Number(sample[col]))
    })
  }

  const exportChart = () => {
    if (!svgRef.current) return

    const svgElement = svgRef.current
    const serializer = new XMLSerializer()
    const svgString = serializer.serializeToString(svgElement)
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" })
    const svgUrl = URL.createObjectURL(svgBlob)

    const downloadLink = document.createElement("a")
    downloadLink.href = svgUrl
    downloadLink.download = `chart-${chartType}-${new Date().toISOString().split("T")[0]}.svg`
    document.body.appendChild(downloadLink)
    downloadLink.click()
    document.body.removeChild(downloadLink)
    URL.revokeObjectURL(svgUrl)
  }

  useEffect(() => {
    if (!data.length || !xColumn || !yColumn || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const width = 800 - margin.left - margin.right
    const height = 400 - margin.top - margin.bottom

    svg.attr("width", width + margin.left + margin.right).attr("height", height + margin.top + margin.bottom)

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`)

    // Color scale
    const colorScale = d3.scaleOrdinal(d3.schemeCategory10)
    if (colorColumn) {
      const colorDomain = [...new Set(data.map((d) => d[colorColumn]))]
      colorScale.domain(colorDomain)
    }

    // Chart-specific rendering
    if (chartType === "bar") {
      renderBarChart(g, data, xColumn, yColumn, colorColumn, width, height, colorScale)
    } else if (chartType === "line") {
      renderLineChart(g, data, xColumn, yColumn, colorColumn, width, height, colorScale)
    } else if (chartType === "scatter") {
      renderScatterPlot(g, data, xColumn, yColumn, colorColumn, width, height, colorScale)
    }
  }, [data, xColumn, yColumn, colorColumn, chartType])

  const renderBarChart = (
    g: d3.Selection<SVGGElement, unknown, null, undefined>,
    data: any[],
    xCol: string,
    yCol: string,
    colorCol: string,
    width: number,
    height: number,
    colorScale: d3.ScaleOrdinal<string, string, never>,
  ) => {
    // Aggregate data by x column
    const aggregatedData = d3.rollup(
      data,
      (v) => d3.sum(v, (d) => Number(d[yCol]) || 0),
      (d) => d[xCol],
    )

    const chartData = Array.from(aggregatedData, ([key, value]) => ({ [xCol]: key, [yCol]: value }))

    const xScale = d3
      .scaleBand()
      .domain(chartData.map((d) => d[xCol]))
      .range([0, width])
      .padding(0.1)

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(chartData, (d) => d[yCol]) || 0])
      .nice()
      .range([height, 0])

    // X axis
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
      .selectAll("text")
      .style("text-anchor", "end")
      .attr("dx", "-.8em")
      .attr("dy", ".15em")
      .attr("transform", "rotate(-45)")

    // Y axis
    g.append("g").call(d3.axisLeft(yScale))

    // Bars
    g.selectAll(".bar")
      .data(chartData)
      .enter()
      .append("rect")
      .attr("class", "bar")
      .attr("x", (d) => xScale(d[xCol]) || 0)
      .attr("width", xScale.bandwidth())
      .attr("y", (d) => yScale(d[yCol]))
      .attr("height", (d) => height - yScale(d[yCol]))
      .attr("fill", (d) => (colorCol ? colorScale(d[colorCol]) : "hsl(var(--chart-1))"))
      .attr("opacity", 0.8)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 1)

        // Tooltip
        const tooltip = g
          .append("g")
          .attr("class", "tooltip")
          .attr("transform", `translate(${(xScale(d[xCol]) || 0) + xScale.bandwidth() / 2},${yScale(d[yCol]) - 10})`)

        const rect = tooltip
          .append("rect")
          .attr("x", -30)
          .attr("y", -25)
          .attr("width", 60)
          .attr("height", 20)
          .attr("fill", "hsl(var(--popover))")
          .attr("stroke", "hsl(var(--border))")
          .attr("rx", 4)

        tooltip
          .append("text")
          .attr("text-anchor", "middle")
          .attr("y", -10)
          .attr("fill", "hsl(var(--popover-foreground))")
          .style("font-size", "12px")
          .text(d[yCol])
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 0.8)
        g.selectAll(".tooltip").remove()
      })

    // Axis labels
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", 0 - margin.left)
      .attr("x", 0 - height / 2)
      .attr("dy", "1em")
      .style("text-anchor", "middle")
      .attr("fill", "hsl(var(--foreground))")
      .text(yCol)

    g.append("text")
      .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 10})`)
      .style("text-anchor", "middle")
      .attr("fill", "hsl(var(--foreground))")
      .text(xCol)
  }

  const renderLineChart = (
    g: d3.Selection<SVGGElement, unknown, null, undefined>,
    data: any[],
    xCol: string,
    yCol: string,
    colorCol: string,
    width: number,
    height: number,
    colorScale: d3.ScaleOrdinal<string, string, never>,
  ) => {
    // Sort data by x column
    const sortedData = [...data].sort((a, b) => {
      const aVal = a[xCol]
      const bVal = b[xCol]
      if (!isNaN(Number(aVal)) && !isNaN(Number(bVal))) {
        return Number(aVal) - Number(bVal)
      }
      return String(aVal).localeCompare(String(bVal))
    })

    const xScale = d3
      .scalePoint()
      .domain(sortedData.map((d) => d[xCol]))
      .range([0, width])
      .padding(0.1)

    const yScale = d3
      .scaleLinear()
      .domain(d3.extent(sortedData, (d) => Number(d[yCol])) as [number, number])
      .nice()
      .range([height, 0])

    // X axis
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
      .selectAll("text")
      .style("text-anchor", "end")
      .attr("dx", "-.8em")
      .attr("dy", ".15em")
      .attr("transform", "rotate(-45)")

    // Y axis
    g.append("g").call(d3.axisLeft(yScale))

    // Line generator
    const line = d3
      .line<any>()
      .x((d) => xScale(d[xCol]) || 0)
      .y((d) => yScale(Number(d[yCol])))
      .curve(d3.curveMonotoneX)

    // Group data by color column if specified
    const groupedData = colorCol ? d3.group(sortedData, (d) => d[colorCol]) : new Map([["default", sortedData]])

    // Draw lines
    groupedData.forEach((lineData, key) => {
      g.append("path")
        .datum(lineData)
        .attr("fill", "none")
        .attr("stroke", colorCol ? colorScale(key) : "hsl(var(--chart-1))")
        .attr("stroke-width", 2)
        .attr("d", line)

      // Add dots
      g.selectAll(`.dot-${key}`)
        .data(lineData)
        .enter()
        .append("circle")
        .attr("class", `dot-${key}`)
        .attr("cx", (d) => xScale(d[xCol]) || 0)
        .attr("cy", (d) => yScale(Number(d[yCol])))
        .attr("r", 4)
        .attr("fill", colorCol ? colorScale(key) : "hsl(var(--chart-1))")
        .on("mouseover", function (event, d) {
          d3.select(this).attr("r", 6)

          // Tooltip
          const tooltip = g
            .append("g")
            .attr("class", "tooltip")
            .attr("transform", `translate(${xScale(d[xCol]) || 0},${yScale(Number(d[yCol])) - 10})`)

          tooltip
            .append("rect")
            .attr("x", -25)
            .attr("y", -25)
            .attr("width", 50)
            .attr("height", 20)
            .attr("fill", "hsl(var(--popover))")
            .attr("stroke", "hsl(var(--border))")
            .attr("rx", 4)

          tooltip
            .append("text")
            .attr("text-anchor", "middle")
            .attr("y", -10)
            .attr("fill", "hsl(var(--popover-foreground))")
            .style("font-size", "12px")
            .text(d[yCol])
        })
        .on("mouseout", function () {
          d3.select(this).attr("r", 4)
          g.selectAll(".tooltip").remove()
        })
    })

    // Axis labels
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", 0 - margin.left)
      .attr("x", 0 - height / 2)
      .attr("dy", "1em")
      .style("text-anchor", "middle")
      .attr("fill", "hsl(var(--foreground))")
      .text(yCol)

    g.append("text")
      .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 10})`)
      .style("text-anchor", "middle")
      .attr("fill", "hsl(var(--foreground))")
      .text(xCol)
  }

  const renderScatterPlot = (
    g: d3.Selection<SVGGElement, unknown, null, undefined>,
    data: any[],
    xCol: string,
    yCol: string,
    colorCol: string,
    width: number,
    height: number,
    colorScale: d3.ScaleOrdinal<string, string, never>,
  ) => {
    const xScale = d3
      .scaleLinear()
      .domain(d3.extent(data, (d) => Number(d[xCol])) as [number, number])
      .nice()
      .range([0, width])

    const yScale = d3
      .scaleLinear()
      .domain(d3.extent(data, (d) => Number(d[yCol])) as [number, number])
      .nice()
      .range([height, 0])

    // X axis
    g.append("g").attr("transform", `translate(0,${height})`).call(d3.axisBottom(xScale))

    // Y axis
    g.append("g").call(d3.axisLeft(yScale))

    // Scatter points
    g.selectAll(".dot")
      .data(data)
      .enter()
      .append("circle")
      .attr("class", "dot")
      .attr("cx", (d) => xScale(Number(d[xCol])))
      .attr("cy", (d) => yScale(Number(d[yCol])))
      .attr("r", 5)
      .attr("fill", (d) => (colorCol ? colorScale(d[colorCol]) : "hsl(var(--chart-1))"))
      .attr("opacity", 0.7)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("r", 7).attr("opacity", 1)

        // Tooltip
        const tooltip = g
          .append("g")
          .attr("class", "tooltip")
          .attr("transform", `translate(${xScale(Number(d[xCol]))},${yScale(Number(d[yCol])) - 15})`)

        tooltip
          .append("rect")
          .attr("x", -40)
          .attr("y", -25)
          .attr("width", 80)
          .attr("height", 20)
          .attr("fill", "hsl(var(--popover))")
          .attr("stroke", "hsl(var(--border))")
          .attr("rx", 4)

        tooltip
          .append("text")
          .attr("text-anchor", "middle")
          .attr("y", -10)
          .attr("fill", "hsl(var(--popover-foreground))")
          .style("font-size", "12px")
          .text(`(${d[xCol]}, ${d[yCol]})`)
      })
      .on("mouseout", function () {
        d3.select(this).attr("r", 5).attr("opacity", 0.7)
        g.selectAll(".tooltip").remove()
      })

    // Axis labels
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", 0 - margin.left)
      .attr("x", 0 - height / 2)
      .attr("dy", "1em")
      .style("text-anchor", "middle")
      .attr("fill", "hsl(var(--foreground))")
      .text(yCol)

    g.append("text")
      .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 10})`)
      .style("text-anchor", "middle")
      .attr("fill", "hsl(var(--foreground))")
      .text(xCol)
  }

  const getChartIcon = () => {
    switch (chartType) {
      case "bar":
        return <BarChart3 className="w-5 h-5" />
      case "line":
        return <LineChart className="w-5 h-5" />
      case "scatter":
        return <Scatter3D className="w-5 h-5" />
      default:
        return <BarChart3 className="w-5 h-5" />
    }
  }

  if (!data.length) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-2">
          <p className="text-lg font-medium text-muted-foreground">No data to visualize</p>
          <p className="text-sm text-muted-foreground">Upload a dataset to see interactive charts</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {getChartIcon()}
          <h3 className="text-lg font-semibold capitalize">{chartType} Chart</h3>
        </div>
        <Button variant="outline" size="sm" onClick={exportChart} className="gap-2 bg-transparent">
          <Download className="w-4 h-4" />
          Export SVG
        </Button>
      </div>

      {/* Chart Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">X Axis</label>
          <Select value={xColumn} onValueChange={setXColumn}>
            <SelectTrigger>
              <SelectValue placeholder="Select X column" />
            </SelectTrigger>
            <SelectContent>
              {columns.map((column) => (
                <SelectItem key={column} value={column}>
                  {column}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Y Axis</label>
          <Select value={yColumn} onValueChange={setYColumn}>
            <SelectTrigger>
              <SelectValue placeholder="Select Y column" />
            </SelectTrigger>
            <SelectContent>
              {getNumericColumns().map((column) => (
                <SelectItem key={column} value={column}>
                  {column}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Color By (Optional)</label>
          <Select value={colorColumn} onValueChange={setColorColumn}>
            <SelectTrigger>
              <SelectValue placeholder="Select color column" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {getCategoricalColumns().map((column) => (
                <SelectItem key={column} value={column}>
                  {column}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Chart */}
      <Card className="p-6">
        <div className="w-full overflow-x-auto">
          <svg ref={svgRef} className="w-full h-auto" style={{ minWidth: "800px" }} />
        </div>
      </Card>
    </div>
  )
}
