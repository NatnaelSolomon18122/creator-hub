'use client'

import { useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { Bell, CheckCircle, XCircle, Clock, DollarSign, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { useNotifications } from '@/hooks/useNotifications'
import type { Notification } from '@/types'

const NOTIFICATION_ICONS: Record<string, any> = {
  approval: CheckCircle,
  rejection: XCircle,
  task_due: Clock,
  deal_paid: DollarSign,
  info: Bell,
}

const NOTIFICATION_COLORS: Record<string, string> = {
  approval: 'text-purple-500',
  rejection: 'text-amber-500',
  task_due: 'text-blue-500',
  deal_paid: 'text-green-500',
  info: 'text-gray-500',
}

export default function NotificationBell() {
  const router = useRouter()
  const { notifications, unreadCount, markRead, markAllRead, loading } = useNotifications()

  const handleNotificationClick = (notification: Notification) => {
    markRead(notification.id)
    if (notification.link) {
      router.push(notification.link)
    }
  }

  if (loading) {
    return null
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-8 w-8">
          <Bell className="w-5 h-5 text-gray-400" />
          {unreadCount > 0 && (
            <Badge
              className={`absolute -top-1 -right-1 h-5 min-w-5 flex items-center justify-center p-0 ${
                unreadCount > 9 ? 'text-xs' : 'text-xs'
              }`}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 bg-[#111111] border border-[#2A2A2A] p-0">
        <div className="p-4 border-b border-[#2A2A2A] flex items-center justify-between">
          <h3 className="font-semibold text-white">Notifications</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllRead}
              className="text-gray-400 hover:text-white"
            >
              Mark all read
            </Button>
          )}
        </div>

        <div className="max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p className="text-gray-400">You're all caught up ✓</p>
            </div>
          ) : (
            notifications.map(notification => {
              const Icon = NOTIFICATION_ICONS[notification.type || 'default'] || Bell
              const colorClass = NOTIFICATION_COLORS[notification.type || 'default'] || 'text-gray-500'

              return (
                <div
                  key={notification.id}
                  className={`p-4 border-b border-[#2A2A2A] cursor-pointer hover:bg-[#1C1C1C] transition-colors ${
                    !notification.read ? 'bg-[#1C1C1C]' : 'bg-transparent'
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex gap-3">
                    <div className={`flex-shrink-0 ${colorClass}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          !notification.read ? 'text-white' : 'text-gray-400'
                        }`}
                      >
                        {notification.title}
                      </p>
                      {notification.body && (
                        <p className="text-xs text-gray-400 mt-1">{notification.body}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
