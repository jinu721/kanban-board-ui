import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  MoreHorizontal, 
  Calendar, 
  User, 
  Flag,
  MessageCircle,
  Paperclip,
  X,
  Edit3,
  Trash2,
  Clock
} from 'lucide-react'

interface Task {
  id: string
  title: string
  description: string
  priority: 'low' | 'medium' | 'high'
  assignee: string
  dueDate: string
  comments: number
  attachments: number
  tags: string[]
}

interface Column {
  id: string
  title: string
  color: string
  tasks: Task[]
}

function App() {
  const [showAddModal, setShowAddModal] = useState(false)
  const [draggedTask, setDraggedTask] = useState<string | null>(null)
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as const,
    assignee: 'John Doe',
    dueDate: ''
  })

  const [columns, setColumns] = useState<Column[]>([
    {
      id: 'todo',
      title: 'To Do',
      color: 'bg-gray-100',
      tasks: [
        {
          id: '1',
          title: 'Design new landing page',
          description: 'Create a modern and responsive landing page for the new product launch',
          priority: 'high',
          assignee: 'Sarah Wilson',
          dueDate: '2024-01-15',
          comments: 3,
          attachments: 2,
          tags: ['Design', 'UI/UX']
        },
        {
          id: '2',
          title: 'Set up analytics tracking',
          description: 'Implement Google Analytics and custom event tracking',
          priority: 'medium',
          assignee: 'Mike Johnson',
          dueDate: '2024-01-18',
          comments: 1,
          attachments: 0,
          tags: ['Analytics', 'Development']
        }
      ]
    },
    {
      id: 'inprogress',
      title: 'In Progress',
      color: 'bg-blue-100',
      tasks: [
        {
          id: '3',
          title: 'API integration',
          description: 'Connect frontend with the new REST API endpoints',
          priority: 'high',
          assignee: 'Alex Chen',
          dueDate: '2024-01-12',
          comments: 5,
          attachments: 1,
          tags: ['Development', 'Backend']
        }
      ]
    },
    {
      id: 'review',
      title: 'Review',
      color: 'bg-yellow-100',
      tasks: [
        {
          id: '4',
          title: 'Code review for auth module',
          description: 'Review the authentication and authorization implementation',
          priority: 'medium',
          assignee: 'Emma Davis',
          dueDate: '2024-01-10',
          comments: 2,
          attachments: 0,
          tags: ['Review', 'Security']
        }
      ]
    },
    {
      id: 'done',
      title: 'Done',
      color: 'bg-green-100',
      tasks: [
        {
          id: '5',
          title: 'Database optimization',
          description: 'Optimize database queries and add proper indexing',
          priority: 'low',
          assignee: 'David Brown',
          dueDate: '2024-01-08',
          comments: 4,
          attachments: 3,
          tags: ['Database', 'Performance']
        }
      ]
    }
  ])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500'
      case 'medium':
        return 'bg-yellow-500'
      case 'low':
        return 'bg-green-500'
      default:
        return 'bg-gray-500'
    }
  }

  const handleAddTask = () => {
    if (!newTask.title.trim()) return

    const task: Task = {
      id: Date.now().toString(),
      title: newTask.title,
      description: newTask.description,
      priority: newTask.priority,
      assignee: newTask.assignee,
      dueDate: newTask.dueDate,
      comments: 0,
      attachments: 0,
      tags: ['New']
    }

    setColumns(prev => prev.map(col => 
      col.id === 'todo' 
        ? { ...col, tasks: [...col.tasks, task] }
        : col
    ))

    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      assignee: 'John Doe',
      dueDate: ''
    })
    setShowAddModal(false)
  }

  const handleDragStart = (taskId: string) => {
    setDraggedTask(taskId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, targetColumnId: string) => {
    e.preventDefault()
    if (!draggedTask) return

    setColumns(prev => {
      const newColumns = [...prev]
      let draggedTaskData: Task | null = null
      
      newColumns.forEach(col => {
        const taskIndex = col.tasks.findIndex(task => task.id === draggedTask)
        if (taskIndex !== -1) {
          draggedTaskData = col.tasks[taskIndex]
          col.tasks.splice(taskIndex, 1)
        }
      })

      if (draggedTaskData) {
        const targetColumn = newColumns.find(col => col.id === targetColumnId)
        if (targetColumn) {
          targetColumn.tasks.push(draggedTaskData)
        }
      }

      return newColumns
    })

    setDraggedTask(null)
  }

  const TaskCard = ({ task }: { task: Task }) => (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ scale: 1.02, y: -2 }}
      draggable
      onDragStart={() => handleDragStart(task.id)}
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 cursor-move hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.priority)}`} />
          <span className="text-xs font-medium text-gray-500 uppercase">
            {task.priority}
          </span>
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <MoreHorizontal size={16} />
        </motion.button>
      </div>

      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
        {task.title}
      </h3>
      
      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
        {task.description}
      </p>

      <div className="flex flex-wrap gap-1 mb-4">
        {task.tags.map((tag, index) => (
          <span
            key={index}
            className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center text-gray-500 text-xs">
            <MessageCircle size={14} className="mr-1" />
            {task.comments}
          </div>
          <div className="flex items-center text-gray-500 text-xs">
            <Paperclip size={14} className="mr-1" />
            {task.attachments}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex items-center text-gray-500 text-xs">
            <Calendar size={14} className="mr-1" />
            {new Date(task.dueDate).toLocaleDateString()}
          </div>
          <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-medium">
              {task.assignee.split(' ').map(n => n[0]).join('')}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )

  const Column = ({ column }: { column: Column }) => (
    <div className="flex-1 min-w-80">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <h2 className="font-semibold text-gray-900">{column.title}</h2>
          <span className="bg-gray-200 text-gray-700 text-sm px-2 py-1 rounded-full">
            {column.tasks.length}
          </span>
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowAddModal(true)}
          className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Plus size={20} />
        </motion.button>
      </div>

      <motion.div
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, column.id)}
        className={`${column.color} rounded-2xl p-4 min-h-96 space-y-3`}
      >
        <AnimatePresence>
          {column.tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </AnimatePresence>

        {column.tasks.length === 0 && (
          <div className="flex items-center justify-center h-32 text-gray-400">
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-2">
                <Plus size={20} />
              </div>
              <p className="text-sm">Drop tasks here</p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Project Board</h1>
            <p className="text-gray-600">Manage your tasks and track progress</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <User className="mr-2" size={16} />
              Team
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAddModal(true)}
              className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="mr-2" size={16} />
              Add Task
            </motion.button>
          </div>
        </motion.div>

        <div className="flex space-x-6 overflow-x-auto pb-6">
          {columns.map((column) => (
            <Column key={column.id} column={column} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Add New Task</h2>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={20} />
                </motion.button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter task title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Enter task description"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                    <select
                      value={newTask.priority}
                      onChange={(e) => setNewTask(prev => ({ ...prev, priority: e.target.value as any }))}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                    <input
                      type="date"
                      value={newTask.dueDate}
                      onChange={(e) => setNewTask(prev => ({ ...prev, dueDate: e.target.value }))}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assignee</label>
                  <select
                    value={newTask.assignee}
                    onChange={(e) => setNewTask(prev => ({ ...prev, assignee: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="John Doe">John Doe</option>
                    <option value="Sarah Wilson">Sarah Wilson</option>
                    <option value="Mike Johnson">Mike Johnson</option>
                    <option value="Alex Chen">Alex Chen</option>
                    <option value="Emma Davis">Emma Davis</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddTask}
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Task
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App