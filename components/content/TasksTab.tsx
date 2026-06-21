'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useUserContext } from '@/contexts/UserContext'
import { useCanAccess } from '@/hooks/usePermissions'
import { differenceInDays, isPast } from 'date-fns'
import { 
  ChevronDown, ChevronRight, Plus, GripVertical, MoreVertical, 
  Edit, Trash2, Check, X 
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'
import { DndContext, DragEndEvent, DragOverlay, closestCenter, useSensor, useSensors, PointerSensor } from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task, TaskStatus, Profile, ChecklistItem } from '@/types'

const STATUS_COLORS: Record<TaskStatus, string> = {
  todo: 'bg-gray-600',
  in_progress: 'bg-blue-600',
  done: 'bg-green-600',
  overdue: 'bg-red-600',
}

const ROLE_COLORS: Record<string, string> = {
  creator: 'bg-purple-600',
  manager: 'bg-amber-600',
  editor: 'bg-blue-600',
  camera_operator: 'bg-orange-600',
  financial_advisor: 'bg-green-600',
  custom: 'bg-gray-600',
}

const TASK_TEMPLATES: Record<string, string[]> = {
  youtube: ['Research', 'Script', 'Record A-roll', 'Record B-roll', 'Edit', 'Color Grade', 'Thumbnail x3', 'Upload', 'Monitor'],
  short_form: ['Concept', 'Script', 'Film', 'Edit', 'Thumbnail', 'Caption', 'Upload'],
  podcast: ['Outline', 'Record', 'Edit audio', 'Write show notes', 'Chapters', 'Upload', 'Promote'],
}

interface TasksTabProps {
  contentId: string
}

// Sortable task row component
function SortableTaskRow({ 
  task, 
  onToggleDone, 
  onExpand, 
  expanded, 
  onUpdate, 
  onDelete,
  canEdit 
}: { 
  task: Task, 
  onToggleDone: (id: string) => void,
  onExpand: (id: string) => void,
  expanded: boolean,
  onUpdate: (id: string, field: string, value: any) => void,
  onDelete: (id: string) => void,
  canEdit: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const isOverdue = task.due_date && isPast(new Date(task.due_date)) && task.status !== 'done'
  const status = isOverdue ? 'overdue' : task.status

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <div 
        className={`flex items-center gap-3 p-3 bg-[#1C1C1C] border border-[#2A2A2A] rounded-lg mb-2 hover:border-[#7C3AED] transition-colors ${isOverdue ? 'border-l-4 border-l-red-500' : ''}`}
      >
        <GripVertical className="w-4 h-4 text-gray-500 cursor-grab" />
        <Checkbox
          checked={task.status === 'done'}
          onCheckedChange={() => onToggleDone(task.id)}
          disabled={!canEdit}
        />
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium ${task.status === 'done' ? 'text-gray-500 line-through' : 'text-white'}`}>
            {task.title}
          </p>
        </div>
        {task.assigned_to && (
          <div className="w-8 h-8 rounded-full bg-[#7C3AED] flex items-center justify-center text-white text-xs">
            {task.assigned_to[0].toUpperCase()}
          </div>
        )}
        {task.role && (
          <Badge className={`text-xs ${ROLE_COLORS[task.role] || 'bg-gray-600'}`}>
            {task.role}
          </Badge>
        )}
        {task.due_date && (
          <span className={`text-xs ${isOverdue ? 'text-red-500' : 'text-gray-400'}`}>
            {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
        <Badge className={`text-xs ${STATUS_COLORS[status]}`}>
          {status}
        </Badge>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => onExpand(task.id)}
        >
          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => onDelete(task.id)} className="text-red-500">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {expanded && (
        <div className="ml-8 p-3 bg-[#111111] border border-[#2A2A2A] rounded-lg mb-2">
          {task.description && (
            <p className="text-sm text-gray-300 mb-3">{task.description}</p>
          )}
          {task.subtasks && task.subtasks.length > 0 && (
            <div className="space-y-2 mb-3">
              {task.subtasks.map((subtask: ChecklistItem, idx: number) => (
                <div key={idx} className="flex items-center gap-2">
                  <Checkbox checked={subtask.done} disabled={!canEdit} />
                  <span className={`text-sm ${subtask.done ? 'text-gray-500 line-through' : 'text-gray-300'}`}>
                    {subtask.label}
                  </span>
                </div>
              ))}
            </div>
          )}
          {canEdit && (
            <div className="space-y-2">
              <Input
                placeholder="Description"
                value={task.description || ''}
                onChange={(e) => onUpdate(task.id, 'description', e.target.value)}
                onBlur={() => onUpdate(task.id, 'description', task.description)}
                className="bg-[#1C1C1C] border-[#2A2A2A]"
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function TasksTab({ contentId }: TasksTabProps) {
  const { profile } = useUserContext()
  const canWriteTasks = useCanAccess('tasks', 'write')
  const supabase = createClient()

  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedTask, setExpandedTask] = useState<string | null>(null)
  const [addTaskOpen, setAddTaskOpen] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', assigned_to: '', due_date: '' })
  const [teamMembers, setTeamMembers] = useState<Profile[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  // Fetch tasks
  useEffect(() => {
    async function fetchTasks() {
      try {
        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          .eq('content_id', contentId)
          .order('sort_order', { ascending: true })

        if (error) throw error
        setTasks(data || [])
      } catch (err) {
        console.error('Error fetching tasks:', err)
      } finally {
        setLoading(false)
      }
    }

    if (contentId) {
      fetchTasks()
    }
  }, [contentId, supabase])

  // Fetch team members
  useEffect(() => {
    async function fetchTeamMembers() {
      const { data } = await supabase.from('profiles').select('*')
      setTeamMembers(data || [])
    }

    fetchTeamMembers()
  }, [supabase])

  // Role-based visibility filter
  const visibleTasks = tasks.filter(task => {
    if (profile?.role === 'creator' || profile?.role === 'manager') return true
    if (profile?.role === 'editor') {
      return task.role === 'editor' || task.assigned_to === profile.id
    }
    if (profile?.role === 'camera_operator') {
      return task.role === 'camera_operator' || task.assigned_to === profile.id
    }
    return true
  })

  // Toggle task done
  const handleToggleDone = async (id: string) => {
    try {
      const task = tasks.find(t => t.id === id)
      const newStatus = task?.status === 'done' ? 'todo' : 'done'
      const { error } = await supabase.from('tasks').update({ status: newStatus as TaskStatus }).eq('id', id)
      if (error) throw error
      setTasks(tasks.map(t => t.id === id ? { ...t, status: newStatus as TaskStatus } : t))
    } catch (err) {
      toast.error('Failed to update task')
    }
  }

  // Update task
  const handleUpdateTask = async (id: string, field: string, value: any) => {
    try {
      const { error } = await supabase.from('tasks').update({ [field]: value }).eq('id', id)
      if (error) throw error
      setTasks(tasks.map(t => t.id === id ? { ...t, [field]: value } : t))
    } catch (err) {
      toast.error('Failed to update task')
    }
  }

  // Delete task
  const handleDeleteTask = async (id: string) => {
    try {
      const { error } = await supabase.from('tasks').delete().eq('id', id)
      if (error) throw error
      toast.success('Task deleted')
      setTasks(tasks.filter(t => t.id !== id))
    } catch (err) {
      toast.error('Failed to delete task')
    }
  }

  // Add task
  const handleAddTask = async () => {
    try {
      const { error } = await supabase.from('tasks').insert({
        content_id: contentId,
        title: newTask.title,
        assigned_to: newTask.assigned_to || null,
        due_date: newTask.due_date || null,
        status: 'todo',
        sort_order: tasks.length,
        created_by: profile?.id,
      })
      if (error) throw error
      toast.success('Task added')
      setAddTaskOpen(false)
      setNewTask({ title: '', assigned_to: '', due_date: '' })

      const { data } = await supabase.from('tasks').select('*').eq('content_id', contentId).order('sort_order', { ascending: true })
      setTasks(data || [])
    } catch (err) {
      toast.error('Failed to add task')
    }
  }

  // Use template
  const handleUseTemplate = async (template: string) => {
    const templateTasks = TASK_TEMPLATES[template] || []
    try {
      const tasksToInsert = templateTasks.map((title, idx) => ({
        content_id: contentId,
        title,
        status: 'todo' as TaskStatus,
        sort_order: tasks.length + idx,
        created_by: profile?.id,
      }))

      const { error } = await supabase.from('tasks').insert(tasksToInsert)
      if (error) throw error
      toast.success(`Template applied: ${templateTasks.length} tasks added`)

      const { data } = await supabase.from('tasks').select('*').eq('content_id', contentId).order('sort_order', { ascending: true })
      setTasks(data || [])
    } catch (err) {
      toast.error('Failed to apply template')
    }
  }

  // Handle drag end
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (activeId === overId) return

    const oldIndex = tasks.findIndex(t => t.id === activeId)
    const newIndex = tasks.findIndex(t => t.id === overId)

    const newTasks = [...tasks]
    const [movedTask] = newTasks.splice(oldIndex, 1)
    newTasks.splice(newIndex, 0, movedTask)

    // Update sort_order
    const updatedTasks = newTasks.map((task, idx) => ({ ...task, sort_order: idx }))
    setTasks(updatedTasks)

    // Save to Supabase
    try {
      await Promise.all(
        updatedTasks.map(task => 
          supabase.from('tasks').update({ sort_order: task.sort_order }).eq('id', task.id)
        )
      )
    } catch (err) {
      toast.error('Failed to reorder tasks')
    }
  }

  if (loading) {
    return <div className="text-center text-gray-400 py-8">Loading tasks...</div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Tasks</h3>
        <div className="flex gap-2">
          {profile?.role === 'creator' && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-[#2A2A2A]">
                  Use Template
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => handleUseTemplate('youtube')}>
                  YouTube Video (9 tasks)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleUseTemplate('short_form')}>
                  Short Form (7 tasks)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleUseTemplate('podcast')}>
                  Podcast (7 tasks)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <Button onClick={() => setAddTaskOpen(true)} className="bg-[#7C3AED] hover:bg-[#9D69F3]" disabled={!canWriteTasks}>
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </Button>
        </div>
      </div>

      {addTaskOpen && (
        <div className="p-4 bg-[#1C1C1C] border border-[#2A2A2A] rounded-lg space-y-3">
          <Input
            placeholder="Task title"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            className="bg-[#111111] border-[#2A2A2A]"
          />
          <Select value={newTask.assigned_to} onValueChange={(value) => setNewTask({ ...newTask, assigned_to: value })}>
            <SelectTrigger className="bg-[#111111] border-[#2A2A2A]">
              <SelectValue placeholder="Assign to" />
            </SelectTrigger>
            <SelectContent>
              {teamMembers.map(member => (
                <SelectItem key={member.id} value={member.id}>
                  {member.full_name} ({member.role})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="date"
            value={newTask.due_date}
            onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
            className="bg-[#111111] border-[#2A2A2A]"
          />
          <div className="flex gap-2">
            <Button onClick={handleAddTask} className="flex-1 bg-[#7C3AED] hover:bg-[#9D69F3]">
              Add Task
            </Button>
            <Button onClick={() => setAddTaskOpen(false)} variant="outline" className="border-[#2A2A2A]">
              Cancel
            </Button>
          </div>
        </div>
      )}

      <DndContext sensors={sensors} onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
        <SortableContext items={visibleTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {visibleTasks.map(task => (
            <SortableTaskRow
              key={task.id}
              task={task}
              onToggleDone={handleToggleDone}
              onExpand={setExpandedTask}
              expanded={expandedTask === task.id}
              onUpdate={handleUpdateTask}
              onDelete={handleDeleteTask}
              canEdit={canWriteTasks}
            />
          ))}
        </SortableContext>

        <DragOverlay>
          {activeId ? (
            <div className="p-3 bg-[#1C1C1C] border border-[#7C3AED] rounded-lg opacity-50">
              <p className="text-white">Dragging...</p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {visibleTasks.length === 0 && (
        <div className="text-center text-gray-400 py-8">
          <p>No tasks yet</p>
        </div>
      )}
    </div>
  )
}
