"use client"

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts"

interface BookingSourceChartProps {
  appBookings: number
  walkInBookings: number
  appRevenue: number
  walkInRevenue: number
}

export function BookingSourceChart({ appBookings, walkInBookings, appRevenue, walkInRevenue }: BookingSourceChartProps) {
  const data = [
    {
      name: "App Bookings",
      bookings: appBookings,
      revenue: appRevenue,
      color: "#10b981",
    },
    {
      name: "Walk-in",
      bookings: walkInBookings,
      revenue: walkInRevenue,
      color: "#f59e0b",
    },
  ]

  const totalBookings = appBookings + walkInBookings
  const totalRevenue = appRevenue + walkInRevenue

  return (
    <div className="h-[300px] w-full">
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="rounded-lg bg-emerald-500/10 p-3 border border-emerald-500/20">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-emerald-500" />
            <span className="text-sm text-muted-foreground">App Bookings</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold">{appBookings}</span>
            <span className="text-sm text-muted-foreground">
              ({((appBookings / totalBookings) * 100).toFixed(0)}%)
            </span>
          </div>
          <div className="mt-1 text-sm text-emerald-500">${appRevenue.toFixed(2)} revenue</div>
        </div>
        <div className="rounded-lg bg-amber-500/10 p-3 border border-amber-500/20">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-amber-500" />
            <span className="text-sm text-muted-foreground">Walk-in</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold">{walkInBookings}</span>
            <span className="text-sm text-muted-foreground">
              ({((walkInBookings / totalBookings) * 100).toFixed(0)}%)
            </span>
          </div>
          <div className="mt-1 text-sm text-amber-500">${walkInRevenue.toFixed(2)} revenue</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
          <XAxis type="number" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            width={90}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload
                return (
                  <div className="rounded-lg border bg-background p-2 shadow-sm">
                    <div className="grid gap-2">
                      <div className="flex flex-col">
                        <span className="text-[0.70rem] uppercase text-muted-foreground">Source</span>
                        <span className="font-bold">{item.name}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[0.70rem] uppercase text-muted-foreground">Bookings</span>
                        <span className="font-bold">{item.bookings}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[0.70rem] uppercase text-muted-foreground">Revenue</span>
                        <span className="font-bold">${item.revenue.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )
              }
              return null
            }}
          />
          <Bar dataKey="bookings" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
