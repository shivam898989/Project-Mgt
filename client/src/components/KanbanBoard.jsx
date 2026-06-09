import { useState } from 'react';
import { MessageSquare, Calendar, User } from 'lucide-react';
import Badge from './Badge';
import Avatar from './Avatar';
import { formatDate, isOverdue } from '../utils/helpers';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: 'var(--status-todo)' },
  { id: 'in_progress', label: 'In Progress', color: 'var(--status-in-progress)' },
  { id: 'in_review', label: 'In Review', color: 'var(--status-in-review)' },
  { id: 'done', label: 'Done', color: 'var(--status-done)' },
];

/**
 * Kanban board with drag-and-drop task management
 */
export default function KanbanBoard({ tasks, projectId, onTaskClick, onTaskUpdate }) {
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const { addToast } = useToast();

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
    // Add a slight delay so the dragging class doesn't flash immediately
    setTimeout(() => {
      e.target.classList.add('dragging');
    }, 0);
  };

  const handleDragEnd = (e) => {
    e.target.classList.remove('dragging');
    setDraggedTask(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e, columnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(columnId);
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    setDragOverColumn(null);

    if (!draggedTask || draggedTask.status === newStatus) return;

    try {
      await api.patch(`/projects/${projectId}/tasks/${draggedTask.id}/status`, {
        status: newStatus,
      });
      addToast(`Task moved to ${COLUMNS.find((c) => c.id === newStatus)?.label}`, 'success');
      if (onTaskUpdate) onTaskUpdate();
    } catch (err) {
      addToast('Failed to move task', 'error');
    }
  };

  return (
    <div className="kanban-board">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column.id);

        return (
          <div
            key={column.id}
            className="kanban-column"
            onDragOver={(e) => handleDragOver(e, column.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            {/* Column header */}
            <div className="kanban-column-header">
              <div className="kanban-column-title">
                <div className="kanban-dot" style={{ backgroundColor: column.color }} />
                {column.label}
              </div>
              <span className="kanban-count">{columnTasks.length}</span>
            </div>

            {/* Task cards */}
            <div className={`kanban-tasks ${dragOverColumn === column.id ? 'drag-over' : ''}`}>
              {columnTasks.map((task) => (
                <div
                  key={task.id}
                  className="task-card"
                  draggable
                  onDragStart={(e) => handleDragStart(e, task)}
                  onDragEnd={handleDragEnd}
                  onClick={() => onTaskClick && onTaskClick(task)}
                >
                  <div className="task-card-title">{task.title}</div>
                  <Badge value={task.priority} type="priority" />

                  <div className="task-card-footer">
                    <div className="task-card-meta">
                      {task.assignee && (
                        <Avatar name={task.assignee.name} avatar={task.assignee.avatar} size="sm" />
                      )}
                      {task.dueDate && (
                        <span className={isOverdue(task.dueDate) && task.status !== 'done' ? 'task-overdue' : ''}>
                          <Calendar size={12} style={{ marginRight: '3px', verticalAlign: 'middle' }} />
                          {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                    {task.commentCount > 0 && (
                      <div className="task-card-meta">
                        <MessageSquare size={12} />
                        {task.commentCount}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {columnTasks.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: 'var(--space-xl) var(--space-md)',
                  color: 'var(--text-muted)',
                  fontSize: '0.82rem',
                }}>
                  No tasks
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
