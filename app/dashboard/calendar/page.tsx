'use client'

import { useState } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const renderDays = () => {
    const days = []
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="p-2"></div>)
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday = day === new Date().getDate() && 
                      currentDate.getMonth() === new Date().getMonth() && 
                      currentDate.getFullYear() === new Date().getFullYear()
      
      days.push(
        <div
          key={day}
          className={`p-2 text-center rounded-lg cursor-pointer transition-colors ${
            isToday 
              ? 'bg-[#7C3AED] text-white' 
              : 'text-[#52525B] hover:bg-[#111111] hover:text-white'
          }`}
        >
          {day}
        </div>
      )
    }

    return days
  }

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-7">
        <div>
          <h1 className="text-[24px] font-semibold text-white font-syne">Calendar</h1>
          <p className="text-[#A1A1AA] text-[14px] mt-1">View your content schedule and deadlines</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={prevMonth}
            className="p-2 text-[#A1A1AA] hover:text-white hover:bg-[#111111] rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-white font-medium text-[14px]">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <button
            onClick={nextMonth}
            className="p-2 text-[#A1A1AA] hover:text-white hover:bg-[#111111] rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl p-6 overflow-x-auto">
        <div className="grid grid-cols-7 gap-2 mb-4 min-w-[600px]">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="p-2 text-center text-[#52525B] font-medium text-[11px] uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2 min-w-[600px]">
          {renderDays()}
        </div>
      </div>

      <div className="mt-8 p-6 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl">
        <h2 className="text-[16px] font-semibold text-white mb-4">Upcoming Events</h2>
        <div className="text-center py-8">
          <div className="w-16 h-16 rounded-full bg-[#18181B] flex items-center justify-center mx-auto mb-4">
            <CalendarIcon className="w-8 h-8 text-[#52525B]" />
          </div>
          <p className="text-[#A1A1AA] text-[13px]">No upcoming events</p>
        </div>
      </div>
    </div>
  )
}
