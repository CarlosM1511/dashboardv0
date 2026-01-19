"use client"

import type React from "react"

import { Card } from "@/components/ui/card"
import { AlertCircle, TrendingUp, Clock, Users, DollarSign } from "lucide-react"
import { useMemo } from "react"

interface Booking {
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

interface Insight {
  icon: React.ReactNode
  title: string
  description: string
  action: string
  type: "revenue" | "utilization" | "peak" | "behavior"
}

interface InsightsSectionProps {
  bookings: Booking[]
  courtFilter: string
  genderFilter: string
  applicationFilter: string
}

export default function InsightsSection({ bookings, courtFilter, genderFilter, applicationFilter }: InsightsSectionProps) {
  const insights = useMemo(() => {
    const insights: Insight[] = []

    // Calculate key metrics
    const totalRevenue = bookings.reduce((sum, b) => sum + b.price, 0) / 100
    const totalBookings = bookings.length
    const appBookings = bookings.filter((b) => b.application === "Yes").length
    const walkInBookings = totalBookings - appBookings
    const appBookingRate = totalBookings > 0 ? (appBookings / totalBookings) * 100 : 0
    const avgPrice = totalBookings > 0 ? totalRevenue / totalBookings : 0

    // Revenue by booking type
    const appRevenue = bookings.filter((b) => b.application === "Yes").reduce((sum, b) => sum + b.price, 0) / 100
    const walkInRevenue = bookings.filter((b) => b.application === "No").reduce((sum, b) => sum + b.price, 0) / 100
    const avgWalkInPrice = walkInBookings > 0 ? walkInRevenue / walkInBookings : 0
    const avgAppPrice = appBookings > 0 ? appRevenue / appBookings : 0

    // Peak hours analysis
    const hourMap = new Map<string, number>()
    bookings.forEach((booking) => {
      const hour = booking.startTime
      hourMap.set(hour, (hourMap.get(hour) || 0) + 1)
    })
    const sortedHours = Array.from(hourMap.entries()).sort((a, b) => b[1] - a[1])
    const peakHour = sortedHours[0]?.[0] || ""
    const peakHourBookings = sortedHours[0]?.[1] || 0
    const peakHourRate = totalBookings > 0 ? (peakHourBookings / totalBookings) * 100 : 0

    // Day analysis
    const dayMap = new Map<string, number>()
    bookings.forEach((booking) => {
      dayMap.set(booking.day, (dayMap.get(booking.day) || 0) + 1)
    })
    const sortedDays = Array.from(dayMap.entries()).sort((a, b) => b[1] - a[1])
    const topDay = sortedDays[0]?.[0] || ""
    const weekendBookings = bookings.filter((b) => b.day === "Saturday" || b.day === "Sunday").length
    const weekendRate = totalBookings > 0 ? (weekendBookings / totalBookings) * 100 : 0

    // Court utilization
    const court1Bookings = bookings.filter((b) => b.court === 1).length
    const court2Bookings = bookings.filter((b) => b.court === 2).length
    const courtBalance = Math.abs(court1Bookings - court2Bookings)
    const courtBalanceRate = totalBookings > 0 ? (courtBalance / totalBookings) * 100 : 0

    // Gender distribution
    const maleBookings = bookings.filter((b) => b.gender === "Male").length
    const femaleBookings = bookings.filter((b) => b.gender === "Female").length
    const maleRate = totalBookings > 0 ? (maleBookings / totalBookings) * 100 : 0

    // INSIGHT 1: App booking optimization
    if (appBookingRate < 70 && applicationFilter === "all") {
      insights.push({
        icon: <DollarSign className="h-5 w-5 text-emerald-500" />,
        title: "Increase app-based bookings",
        description: `Only ${appBookingRate.toFixed(0)}% of bookings are made through the app. Walk-in customers pay an average of $${avgWalkInPrice.toFixed(2)} vs $${avgAppPrice.toFixed(2)} for app users, representing potential revenue leakage.`,
        action:
          "Launch a promotional campaign offering a 10% discount for first-time app users to drive adoption and capture advance bookings.",
        type: "revenue",
      })
    } else if (appBookingRate >= 70 && applicationFilter === "all") {
      insights.push({
        icon: <TrendingUp className="h-5 w-5 text-emerald-500" />,
        title: "Strong digital adoption",
        description: `App bookings represent ${appBookingRate.toFixed(0)}% of total reservations, demonstrating excellent digital engagement and predictable revenue flow.`,
        action:
          "Introduce a loyalty program within the app to further increase retention and encourage repeat bookings from high-value users.",
        type: "revenue",
      })
    }

    // INSIGHT 2: Peak hour optimization
    if (peakHour && peakHourRate > 20) {
      insights.push({
        icon: <Clock className="h-5 w-5 text-blue-500" />,
        title: `Peak demand at ${peakHour}`,
        description: `${peakHourRate.toFixed(0)}% of all bookings occur at ${peakHour}, indicating concentrated demand during this time slot. This creates potential capacity constraints.`,
        action: `Implement dynamic pricing with a 20% premium for ${peakHour} slots and offer 15% discounts for off-peak hours to distribute demand more evenly.`,
        type: "peak",
      })
    }

    // INSIGHT 3: Weekend revenue opportunity
    if (weekendRate > 40) {
      insights.push({
        icon: <TrendingUp className="h-5 w-5 text-purple-500" />,
        title: "Weekend revenue concentration",
        description: `${weekendRate.toFixed(0)}% of bookings occur on weekends. ${topDay} is your busiest day, showing strong leisure demand but potential weekday underutilization.`,
        action:
          "Launch weekday corporate packages or group booking discounts (Monday-Thursday) to capture B2B revenue and improve mid-week occupancy.",
        type: "utilization",
      })
    }

    // INSIGHT 4: Court utilization imbalance
    if (courtBalanceRate > 15 && courtFilter === "all") {
      const lessUsedCourt = court1Bookings < court2Bookings ? "Court 1" : "Court 2"
      insights.push({
        icon: <AlertCircle className="h-5 w-5 text-orange-500" />,
        title: "Uneven court utilization",
        description: `There's a ${courtBalanceRate.toFixed(0)}% difference in bookings between courts. ${lessUsedCourt} is underutilized, representing lost revenue potential.`,
        action: `Investigate why ${lessUsedCourt} has lower demand (lighting, surface quality, location) and address infrastructure issues, or offer preferential pricing to balance usage.`,
        type: "utilization",
      })
    }

    // INSIGHT 5: Gender-specific programming opportunity
    if ((maleRate > 65 || maleRate < 35) && genderFilter === "all") {
      const dominantGender = maleRate > 50 ? "male" : "female"
      const targetGender = dominantGender === "male" ? "female" : "male"
      insights.push({
        icon: <Users className="h-5 w-5 text-pink-500" />,
        title: `Expand ${targetGender} customer base`,
        description: `${dominantGender === "male" ? maleRate.toFixed(0) : (100 - maleRate).toFixed(0)}% of bookings come from ${dominantGender} players. You're missing significant market share in the ${targetGender} segment.`,
        action: `Partner with local ${targetGender} padel communities, host ${targetGender}-focused clinics or tournaments, and create targeted social media campaigns to diversify your customer base.`,
        type: "behavior",
      })
    }

    // INSIGHT 6: Active filters context
    if (courtFilter !== "all" || genderFilter !== "all" || applicationFilter !== "all") {
      const activeFilters = []
      if (courtFilter !== "all") activeFilters.push(`Court ${courtFilter}`)
      if (genderFilter !== "all") activeFilters.push(genderFilter)
      if (applicationFilter !== "all") activeFilters.push(applicationFilter === "Yes" ? "App bookings" : "Walk-ins")

      insights.push({
        icon: <AlertCircle className="h-5 w-5 text-cyan-500" />,
        title: "Filtered view active",
        description: `Currently viewing data for: ${activeFilters.join(", ")}. This segment represents ${totalBookings} bookings with $${totalRevenue.toFixed(2)} in revenue.`,
        action:
          "Clear filters to see comprehensive insights across all segments, or continue analyzing this specific cohort to identify targeted opportunities.",
        type: "behavior",
      })
    }

    return insights.slice(0, 5)
  }, [bookings, courtFilter, genderFilter, applicationFilter])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Insights & Recommendations</h2>
          <p className="text-sm text-muted-foreground">Data-driven strategies to optimize your club performance</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {insights.map((insight, index) => (
          <Card key={index} className="p-4 bg-background/50 backdrop-blur">
            <div className="mb-3 flex items-start gap-3">
              <div className="mt-0.5">{insight.icon}</div>
              <div className="flex-1 space-y-1">
                <h3 className="font-semibold text-sm leading-tight">{insight.title}</h3>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <p className="text-muted-foreground leading-relaxed">
                <span className="font-medium text-foreground">What: </span>
                {insight.description}
              </p>
              <p className="text-muted-foreground leading-relaxed">
                <span className="font-medium text-foreground">Action: </span>
                {insight.action}
              </p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
