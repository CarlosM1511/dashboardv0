"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import InsightsSection from "@/components/insights-section"
import { BarChart3, Database, LayoutDashboard, Trophy } from "lucide-react"
import { padelBookings } from "@/data/padel-data"
import { useState, useMemo } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"

export default function StatisticsPage() {
  const [courtFilter, setCourtFilter] = useState<string>("all")
  const [genderFilter, setGenderFilter] = useState<string>("all")
  const [applicationFilter, setApplicationFilter] = useState<string>("all")

  const filteredBookings = useMemo(() => {
    return padelBookings.filter((booking) => {
      if (courtFilter !== "all" && booking.court.toString() !== courtFilter) return false
      if (genderFilter !== "all" && booking.gender !== genderFilter) return false
      if (applicationFilter !== "all" && booking.application !== applicationFilter) return false
      return true
    })
  }, [courtFilter, genderFilter, applicationFilter])

  const totalRevenue = useMemo(() => {
    return filteredBookings.reduce((sum, booking) => sum + booking.price, 0) / 100
  }, [filteredBookings])

  const totalBookings = filteredBookings.length
  const appBookings = useMemo(() => {
    return filteredBookings.filter((b) => b.application === "Yes").length
  }, [filteredBookings])

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="grid lg:grid-cols-[280px_1fr]">
        <aside className="border-r bg-background/50 backdrop-blur">
          <div className="flex h-16 items-center gap-2 border-b px-6">
            <Trophy className="h-6 w-6 text-emerald-500" />
            <span className="font-bold">Padel Club</span>
          </div>
          <div className="px-4 py-4">
            <Input placeholder="Search" className="bg-background/50" />
          </div>
          <nav className="space-y-2 px-2">
            <Link href="/">
              <Button variant="ghost" className="w-full justify-start gap-2">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Button>
            </Link>
            <Link href="/statistics">
              <Button variant="ghost" className="w-full justify-start gap-2 bg-accent">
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
              <h1 className="text-2xl font-bold">Statistics & Insights</h1>
              <div className="text-sm text-muted-foreground">AI-powered analysis and recommendations</div>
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

          <div className="mb-6 grid gap-4 md:grid-cols-3">
            <Card className="p-4 bg-background/50 backdrop-blur">
              <div className="text-sm text-muted-foreground">Filtered Revenue</div>
              <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
            </Card>
            <Card className="p-4 bg-background/50 backdrop-blur">
              <div className="text-sm text-muted-foreground">Filtered Bookings</div>
              <div className="text-2xl font-bold">{totalBookings}</div>
            </Card>
            <Card className="p-4 bg-background/50 backdrop-blur">
              <div className="text-sm text-muted-foreground">App Adoption Rate</div>
              <div className="text-2xl font-bold">
                {totalBookings > 0 ? ((appBookings / totalBookings) * 100).toFixed(1) : 0}%
              </div>
            </Card>
          </div>

          <InsightsSection
            bookings={filteredBookings}
            courtFilter={courtFilter}
            genderFilter={genderFilter}
            applicationFilter={applicationFilter}
          />
        </main>
      </div>
    </div>
  )
}
