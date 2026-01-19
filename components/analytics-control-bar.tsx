"use client"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CalendarIcon, Download, FileSpreadsheet, FileText, RotateCcw, X } from "lucide-react"
import { format, subDays } from "date-fns"
import type { DateRange } from "react-day-picker"

interface FilterPill {
  id: string
  label: string
  value: string
}

interface AnalyticsControlBarProps {
  dateRange: DateRange | undefined
  onDateRangeChange: (range: DateRange | undefined) => void
  activeFilters: FilterPill[]
  onRemoveFilter: (filterId: string) => void
  onResetFilters: () => void
  onExport: (format: "csv" | "pdf") => void
}

export function AnalyticsControlBar({
  dateRange,
  onDateRangeChange,
  activeFilters,
  onRemoveFilter,
  onResetFilters,
  onExport,
}: AnalyticsControlBarProps) {
  const presets = [
    { label: "Last 7 days", days: 7 },
    { label: "Last 30 days", days: 30 },
    { label: "Last 90 days", days: 90 },
  ]

  const handlePresetSelect = (days: number) => {
    const to = new Date()
    const from = subDays(to, days)
    onDateRangeChange({ from, to })
  }

  const formatDateRange = () => {
    if (!dateRange?.from) return "Select date range"
    if (!dateRange.to) return format(dateRange.from, "MMM d, yyyy")
    return `${format(dateRange.from, "MMM d")} - ${format(dateRange.to, "MMM d, yyyy")}`
  }

  const hasActiveFilters = activeFilters.length > 0 || dateRange?.from

  return (
    <div className="mb-6 rounded-lg border border-border/50 bg-background/80 backdrop-blur-sm p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {/* Date Range Picker */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="h-9 justify-start gap-2 border-border/50 bg-background/50 px-3 text-left font-normal hover:bg-accent/50"
              >
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{formatDateRange()}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <div className="flex">
                <div className="border-r border-border p-3">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground mb-2">Quick Select</p>
                    {presets.map((preset) => (
                      <Button
                        key={preset.days}
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start text-sm font-normal"
                        onClick={() => handlePresetSelect(preset.days)}
                      >
                        {preset.label}
                      </Button>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-sm font-normal text-muted-foreground"
                      onClick={() => onDateRangeChange(undefined)}
                    >
                      All time
                    </Button>
                  </div>
                </div>
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={onDateRangeChange}
                  numberOfMonths={2}
                />
              </div>
            </PopoverContent>
          </Popover>

          {/* Active Filter Pills */}
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">Filters:</span>
              {activeFilters.map((filter) => (
                <div
                  key={filter.id}
                  className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1"
                >
                  <span className="text-xs font-medium text-emerald-400">{filter.label}:</span>
                  <span className="text-xs text-foreground">{filter.value}</span>
                  <button
                    onClick={() => onRemoveFilter(filter.id)}
                    className="ml-1 rounded-full p-0.5 hover:bg-emerald-500/20 transition-colors"
                  >
                    <X className="h-3 w-3 text-emerald-400" />
                    <span className="sr-only">Remove {filter.label} filter</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {dateRange?.from && (
            <div className="flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1">
              <span className="text-xs font-medium text-blue-400">Period:</span>
              <span className="text-xs text-foreground">{formatDateRange()}</span>
              <button
                onClick={() => onDateRangeChange(undefined)}
                className="ml-1 rounded-full p-0.5 hover:bg-blue-500/20 transition-colors"
              >
                <X className="h-3 w-3 text-blue-400" />
                <span className="sr-only">Remove date filter</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Reset Filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              className="h-9 gap-2 text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="text-sm">Reset Filters</span>
            </Button>
          )}

          {/* Export Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-9 gap-2 border-border/50 bg-background/50 hover:bg-accent/50"
              >
                <Download className="h-4 w-4" />
                <span className="text-sm">Export</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="text-xs text-muted-foreground">Export Data</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onExport("csv")} className="gap-2 cursor-pointer">
                <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                <div className="flex flex-col">
                  <span className="text-sm">CSV File</span>
                  <span className="text-xs text-muted-foreground">Spreadsheet format</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onExport("pdf")} className="gap-2 cursor-pointer">
                <FileText className="h-4 w-4 text-red-500" />
                <div className="flex flex-col">
                  <span className="text-sm">PDF Report</span>
                  <span className="text-xs text-muted-foreground">Printable report</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}
