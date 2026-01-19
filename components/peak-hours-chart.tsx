"use client"

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts"
import { useMemo } from "react"

interface PeakHoursChartProps {
  data: { hour: string; bookings: number }[]
}

export function PeakHoursChart({ data }: PeakHoursChartProps) {
  const formattedData = useMemo(() => {
    const allHours = [
      "08:00", "09:00", "10:00", "11:00", "12:00", "13:00",
      "14:00", "15:00", "16:00", "17:00", "18:00", "19:00",
      "20:00", "21:00", "22:00"
    ]

    const hourMap = new Map(data.map((d) => [d.hour, d.bookings]))

    return allHours.map((hour) => ({
      hour,
      displayHour: hour.replace(":00", "h"),
      bookings: hourMap.get(hour) || 0,
    }))
  }, [data])

  const maxBookings = Math.max(...formattedData.map((d) => d.bookings))

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={formattedData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <XAxis
            dataKey="displayHour"
            stroke="#888888"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            interval={0}
            angle={-45}
            textAnchor="end"
            height={50}
          />
          <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="rounded-lg border bg-background p-2 shadow-sm">
                    <div className="grid gap-2">
                      <div className="flex flex-col">
                        <span className="text-[0.70rem] uppercase text-muted-foreground">Time Slot</span>
                        <span className="font-bold">{payload[0].payload.hour}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[0.70rem] uppercase text-muted-foreground">Bookings</span>
                        <span className="font-bold">{payload[0].value}</span>
                      </div>
                    </div>
                  </div>
                )
              }
              return null
            }}
          />
          <Bar dataKey="bookings" radius={[4, 4, 0, 0]}>
            {formattedData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.bookings === maxBookings ? "#10b981" : "#3b82f6"}
                opacity={entry.bookings === 0 ? 0.3 : 1}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
