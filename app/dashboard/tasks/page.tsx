'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Plus, Trash2, Check, CheckSquare } from 'lucide-react'

interface Task {
  id: string
  title: string
  status: string
  created_at: string
}

const statuses = ['todo', 'in_progress', 'done']

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ title: '', status: 'todo' })

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setTasks(data || [])
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('tasks')
        .insert([{ title: formData.title, status: formData.status }])

      if (error) throw error

      setFormData({ title: '', status: 'todo' })
      setShowForm(false)
      fetchTasks()
    } catch (error) {
      console.error('Error creating task:', error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from('tasks').delete().eq('id', id)
      if (error) throw error
      fetchTasks()
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', id)
      if (error) throw error
      fetchTasks()
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-7">
        <div>
          <h1 className="text-[24px] font-semibold text-white font-syne">Tasks</h1>
          <p className="text-[#A1A1AA] text-[14px] mt-1">Manage your production tasks and deadlines</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4.5 py-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150 w-full sm:w-auto"
        >
          + Add Task
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 p-6 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white placeholder-[#52525B] focus:outline-none focus:border-[#3A3A3A] transition-all"
                placeholder="Enter task title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white focus:outline-none focus:border-[#3A3A3A] transition-all"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150 flex-1 sm:flex-none"
              >
                Create Task
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2.5 bg-[#18181B] hover:bg-[#222222] text-white text-[13px] font-medium rounded-lg transition-colors duration-150 flex-1 sm:flex-none"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {tasks.map((task) => (
          <div key={task.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl hover:border-[#3A3A3A] transition-all duration-150 group">
            <div className="flex items-center gap-4 mb-3 sm:mb-0">
              <button
                onClick={() => handleStatusChange(task.id, task.status === 'done' ? 'todo' : 'done')}
                className={`p-2 rounded-lg transition-colors ${
                  task.status === 'done' ? 'text-[#22C55E] bg-[#22C55E]/10' : 'text-[#52525B] hover:bg-[#111111]'
                }`}
              >
                <Check className="w-5 h-5" />
              </button>
              <span className={`text-white text-[14px] ${task.status === 'done' ? 'line-through text-[#52525B]' : ''}`}>
                {task.title}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                className="px-3 py-2 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white text-[13px] focus:outline-none focus:border-[#3A3A3A] transition-all"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleDelete(task.id)}
                className="p-2 text-[#EF4444] hover:bg-[#EF4444]/10 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && (
        <div className="bg-[#1C1C1C] border border-dashed border-[#2A2A2A] rounded-[14px] p-[52px] text-center">
          <div className="w-16 h-16 rounded-full bg-[#18181B] flex items-center justify-center mx-auto mb-4">
            <CheckSquare className="w-8 h-8 text-[#52525B]" />
          </div>
          <p className="text-white text-[15px] font-medium mb-2">No tasks yet</p>
          <p className="text-[#A1A1AA] text-[13px] mb-6 max-w-xs mx-auto">
            Start by adding your first task to stay organized
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-5 py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150"
          >
            + Add Task
          </button>
        </div>
      )}
    </div>
  )
}
