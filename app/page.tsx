"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MetricsCard } from "@/components/metrics-card"
import { BookingsTable } from "@/components/bookings-table"
import { RevenueChart } from "@/components/revenue-chart"
import { BookingsByDayChart } from "@/components/bookings-by-day-chart"
import { PeakHoursChart } from "@/components/peak-hours-chart"
import { GenderDistributionChart } from "@/components/gender-distribution-chart"
import { BookingSourceChart } from "@/components/booking-source-chart"
import { AnalyticsControlBar } from "@/components/analytics-control-bar"
import { BarChart3, Database, LayoutDashboard, Trophy } from "lucide-react"
import { padelBookings } from "@/data/padel-data"
import { useState, useMemo, useCallback, useEffect } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import type { DateRange } from "react-day-picker"
import { isWithinInterval, parse } from "date-fns"

interface PadelBooking {
  date: string
  day: string
  startTime: string
  endTime: string
  duration: number
  name: string
  gender: string
  application: string
  court: number
  price: number
}

export default function Page() {
  const [courtFilter, setCourtFilter] = useState<string>("all")
  const [genderFilter, setGenderFilter] = useState<string>("all")
  const [applicationFilter, setApplicationFilter] = useState<string>("all")

  // Handle orientation changes
  useEffect(() => {
    const handleOrientationChange = () => {
      // Force window resize event to trigger responsive recalculation
      setTimeout(() => {
        window.dispatchEvent(new Event("resize"))
      }, 100)
    }

    window.addEventListener("orientationchange", handleOrientationChange)
    return () => window.removeEventListener("orientationchange", handleOrientationChange)
  }, [])

  // Apply filters
  const filteredBookings = useMemo(() => {
    return padelBookings.filter((booking: PadelBooking) => {
      if (courtFilter !== "all" && booking.court.toString() !== courtFilter) return false
      if (genderFilter !== "all" && booking.gender !== genderFilter) return false
      if (applicationFilter !== "all" && booking.application !== applicationFilter) return false
      return true
    })
  }, [courtFilter, genderFilter, applicationFilter])

  // Calculate KPIs
  const totalRevenue = useMemo(() => {
    return filteredBookings.reduce((sum: number, booking: PadelBooking) => sum + booking.price, 0) / 100
  }, [filteredBookings])

  const totalBookings = filteredBookings.length

  const appBookings = useMemo(() => {
    return filteredBookings.filter((b: PadelBooking) => b.application === "Yes").length
  }, [filteredBookings])

  const avgBookingPrice = useMemo(() => {
    return totalBookings > 0 ? totalRevenue / totalBookings : 0
  }, [totalRevenue, totalBookings])

  // Calculate revenue by date
  const revenueByDate = useMemo(() => {
    const revenueMap = new Map<string, number>()
    filteredBookings.forEach((booking: PadelBooking) => {
      const current = revenueMap.get(booking.date) || 0
      revenueMap.set(booking.date, current + booking.price / 100)
    })
    return Array.from(revenueMap.entries())
      .map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => {
        const dateA = Number.parseInt(a.date.split("-")[0])
        const dateB = Number.parseInt(b.date.split("-")[0])
        return dateA - dateB
      })
  }, [filteredBookings])

  // Calculate bookings by day
  const bookingsByDay = useMemo(() => {
    const dayMap = new Map<string, number>()
    filteredBookings.forEach((booking: PadelBooking) => {
      const current = dayMap.get(booking.day) || 0
      dayMap.set(booking.day, current + 1)
    })
    return Array.from(dayMap.entries()).map(([name, value]) => ({ name, value }))
  }, [filteredBookings])

  // Calculate peak hours
  const peakHours = useMemo(() => {
    const hourMap = new Map<string, number>()
    filteredBookings.forEach((booking: PadelBooking) => {
      // Convert "8:00 AM" or "10:00 AM" to "08:00" or "10:00"
      const timeStr = booking.startTime
      const match = timeStr.match(/(\d{1,2}):(\d{2})\s(AM|PM)/)
      if (match) {
        let hours = parseInt(match[1])
        const minutes = match[2]
        const period = match[3]
        
        // Convert to 24-hour format
        if (period === "PM" && hours !== 12) {
          hours += 12
        } else if (period === "AM" && hours === 12) {
          hours = 0
        }
        
        const hour = `${String(hours).padStart(2, "0")}:${minutes}`
        const current = hourMap.get(hour) || 0
        hourMap.set(hour, current + 1)
      }
    })
    return Array.from(hourMap.entries())
      .map(([hour, bookings]) => ({ hour, bookings }))
      .sort((a, b) => {
        const timeA = Number.parseInt(a.hour.split(":")[0])
        const timeB = Number.parseInt(b.hour.split(":")[0])
        return timeA - timeB
      })
  }, [filteredBookings])

  // Calculate gender distribution
  const genderDistribution = useMemo(() => {
    const genderMap = new Map<string, number>()
    filteredBookings.forEach((booking: PadelBooking) => {
      const current = genderMap.get(booking.gender) || 0
      genderMap.set(booking.gender, current + 1)
    })
    return Array.from(genderMap.entries()).map(([name, value]) => ({ name, value }))
  }, [filteredBookings])

  // Calculate booking source data
  const bookingSourceData = useMemo(() => {
    const appBookings = filteredBookings.filter((b: PadelBooking) => b.application === "Yes")
    const walkInBookings = filteredBookings.filter((b: PadelBooking) => b.application === "No")
    return {
      appBookings: appBookings.length,
      walkInBookings: walkInBookings.length,
      appRevenue: appBookings.reduce((sum: number, b: PadelBooking) => sum + b.price, 0) / 100,
      walkInRevenue: walkInBookings.reduce((sum: number, b: PadelBooking) => sum + b.price, 0) / 100,
    }
  }, [filteredBookings])

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="grid lg:grid-cols-[280px_1fr]">
        <aside className="border-r bg-background/50 backdrop-blur">
          <div className="flex h-16 items-center gap-2 border-b px-6">
            <Trophy className="h-6 w-6 text-emerald-500" />
            <span className="font-bold">Padel Club</span>
          </div>
          <nav className="space-y-2 px-2">
            <Link href="/">
              <Button variant="ghost" className="w-full justify-start gap-2 bg-accent">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Button>
            </Link>
            <Link href="/statistics">
              <Button variant="ghost" className="w-full justify-start gap-2">
                <BarChart3 className="h-4 w-4" />
                Statistics & Insights
              </Button>
            </Link>
            <Link href="/data">
              <Button variant="ghost" className="w-full justify-start gap-2">
                <Database className="h-4 w-4" />
                Relevant Data
              </Button>
            </Link>
          </nav>
        </aside>
        <main className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold">Club Overview</h1>
              <div className="text-sm text-muted-foreground">March 2024 - Booking Analytics</div>
            </div>
            <div className="flex gap-2">
              <Select value={courtFilter} onValueChange={setCourtFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Court" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courts</SelectItem>
                  <SelectItem value="1">Court 1</SelectItem>
                  <SelectItem value="2">Court 2</SelectItem>
                </SelectContent>
              </Select>
              <Select value={genderFilter} onValueChange={setGenderFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Genders</SelectItem>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
              <Select value={applicationFilter} onValueChange={setApplicationFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Booking Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Yes">Via App</SelectItem>
                  <SelectItem value="No">Walk-in</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricsCard
              title="Total Revenue"
              value={`$${totalRevenue.toFixed(2)}`}
              change={{ value: `${totalBookings} bookings`, percentage: "+12.3%", isPositive: true }}
            />
            <MetricsCard
              title="Total Bookings"
              value={totalBookings.toString()}
              change={{ value: "this period", percentage: "+8.1%", isPositive: true }}
            />
            <MetricsCard
              title="App Bookings"
              value={appBookings.toString()}
              change={{
                value: `${((appBookings / totalBookings) * 100).toFixed(1)}%`,
                percentage: "+5.2%",
                isPositive: true,
              }}
            />
            <MetricsCard
              title="Avg Price"
              value={`$${avgBookingPrice.toFixed(2)}`}
              change={{ value: "per booking", percentage: "+2.4%", isPositive: true }}
            />
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Card className="p-6 bg-background/50 backdrop-blur">
              <div className="mb-4">
                <h2 className="text-lg font-semibold">Revenue by Date</h2>
                <p className="text-sm text-muted-foreground">Daily revenue overview</p>
              </div>
              <RevenueChart data={revenueByDate} />
            </Card>

            <Card className="p-6 bg-background/50 backdrop-blur">
              <div className="mb-4">
                <h2 className="text-lg font-semibold">Bookings by Day</h2>
                <p className="text-sm text-muted-foreground">Distribution across weekdays</p>
              </div>
              <BookingsByDayChart data={bookingsByDay} />
            </Card>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Card className="p-6 bg-background/50 backdrop-blur">
              <div className="mb-4">
                <h2 className="text-lg font-semibold">Peak Hours</h2>
                <p className="text-sm text-muted-foreground">Busiest booking times</p>
              </div>
              <PeakHoursChart data={peakHours} />
            </Card>

            <Card className="p-6 bg-background/50 backdrop-blur">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Court Utilization</h2>
                  <p className="text-sm text-muted-foreground">Usage statistics</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Court 1</span>
                  <span className="text-2xl font-bold">{filteredBookings.filter((b) => b.court === 1).length}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-emerald-500"
                    style={{
                      width: `${(filteredBookings.filter((b) => b.court === 1).length / totalBookings) * 100}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between pt-4">
                  <span className="text-sm font-medium">Court 2</span>
                  <span className="text-2xl font-bold">{filteredBookings.filter((b) => b.court === 2).length}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-blue-500"
                    style={{
                      width: `${(filteredBookings.filter((b) => b.court === 2).length / totalBookings) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </Card>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Card className="p-6 bg-background/50 backdrop-blur">
              <div className="mb-4">
                <h2 className="text-lg font-semibold">Gender Distribution</h2>
                <p className="text-sm text-muted-foreground">Bookings by gender</p>
              </div>
              <GenderDistributionChart data={genderDistribution} />
            </Card>

            <Card className="p-6 bg-background/50 backdrop-blur">
              <div className="mb-4">
                <h2 className="text-lg font-semibold">Booking Source</h2>
                <p className="text-sm text-muted-foreground">App vs Walk-in comparison</p>
              </div>
              <BookingSourceChart
                appBookings={bookingSourceData.appBookings}
                walkInBookings={bookingSourceData.walkInBookings}
                appRevenue={bookingSourceData.appRevenue}
                walkInRevenue={bookingSourceData.walkInRevenue}
              />
            </Card>
          </div>

          <div className="mt-6">
            <div className="mb-4">
              <h2 className="text-lg font-semibold">Recent Bookings</h2>
              <p className="text-sm text-muted-foreground">Latest court reservations</p>
            </div>
            <BookingsTable bookings={filteredBookings} />
          </div>
        </main>
      </div>
    </div>
  )
}
