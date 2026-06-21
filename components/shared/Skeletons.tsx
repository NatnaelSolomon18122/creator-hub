import { Skeleton } from '@/components/ui/skeleton'

export function IdeaCardSkeleton() {
  return (
    <div className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl p-4 h-48">
      <Skeleton className="h-4 w-3/4 mb-3 bg-[#2A2A2A]" />
      <Skeleton className="h-3 w-full mb-2 bg-[#2A2A2A]" />
      <Skeleton className="h-3 w-2/3 mb-4 bg-[#2A2A2A]" />
      <div className="flex gap-2">
        <Skeleton className="h-6 w-16 rounded-full bg-[#2A2A2A]" />
        <Skeleton className="h-6 w-16 rounded-full bg-[#2A2A2A]" />
      </div>
    </div>
  )
}

export function ContentCardSkeleton() {
  return (
    <div className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl p-4 h-32">
      <Skeleton className="h-4 w-3/4 mb-2 bg-[#2A2A2A]" />
      <Skeleton className="h-3 w-1/2 bg-[#2A2A2A]" />
    </div>
  )
}

export function TaskRowSkeleton() {
  return (
    <div className="flex items-center gap-4 h-12 px-4 border-b border-[#2A2A2A]">
      <Skeleton className="h-4 w-4 bg-[#2A2A2A]" />
      <Skeleton className="h-4 w-1/3 bg-[#2A2A2A]" />
      <Skeleton className="h-4 w-16 bg-[#2A2A2A]" />
      <Skeleton className="h-4 w-20 bg-[#2A2A2A]" />
    </div>
  )
}

export function DealCardSkeleton() {
  return (
    <div className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl p-4 h-40">
      <div className="flex items-center gap-3 mb-3">
        <Skeleton className="h-10 w-10 rounded-full bg-[#2A2A2A]" />
        <Skeleton className="h-4 w-1/2 bg-[#2A2A2A]" />
      </div>
      <Skeleton className="h-3 w-full mb-2 bg-[#2A2A2A]" />
      <Skeleton className="h-3 w-2/3 bg-[#2A2A2A]" />
    </div>
  )
}

export function StatCardSkeleton() {
  return (
    <div className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl p-4 h-24">
      <Skeleton className="h-8 w-8 rounded-full bg-[#2A2A2A] mb-2" />
      <Skeleton className="h-6 w-1/2 bg-[#2A2A2A]" />
      <Skeleton className="h-3 w-1/3 mt-1 bg-[#2A2A2A]" />
    </div>
  )
}
