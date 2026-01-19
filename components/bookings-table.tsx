"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useState } from "react"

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

interface BookingsTableProps {
  bookings: Booking[]
}

export function BookingsTable({ bookings }: BookingsTableProps) {
  const [sortField, setSortField] = useState<keyof Booking>("date")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")

  const sortedBookings = [...bookings].sort((a, b) => {
    if (sortDirection === "asc") {
      return a[sortField] > b[sortField] ? 1 : -1
    }
    return a[sortField] < b[sortField] ? 1 : -1
  })

  return (
    <div className="rounded-lg border bg-background/50 backdrop-blur">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Day</TableHead>
            <TableHead>Time</TableHead>
            <TableHead>Player</TableHead>
            <TableHead>Gender</TableHead>
            <TableHead>Court</TableHead>
            <TableHead>App</TableHead>
            <TableHead>Price</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedBookings.slice(0, 10).map((booking, index) => (
            <TableRow key={index}>
              <TableCell className="font-medium">{booking.date}</TableCell>
              <TableCell>{booking.day}</TableCell>
              <TableCell className="text-sm">
                {booking.startTime} - {booking.endTime}
              </TableCell>
              <TableCell>{booking.name}</TableCell>
              <TableCell>
                <Badge variant={booking.gender === "Male" ? "default" : "secondary"}>{booking.gender}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant="outline">Court {booking.court}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant={booking.application === "Yes" ? "default" : "destructive"}>{booking.application}</Badge>
              </TableCell>
              <TableCell className="font-semibold">${(booking.price / 100).toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
