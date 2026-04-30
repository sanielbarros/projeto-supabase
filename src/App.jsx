import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import './index.css'

export default function App() {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTasks()
  }, [])

  async function fetchTasks() {
    setLoading(true)
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) console.error('Erro ao buscar tarefas', error)
    else setTasks(data || [])
    
    setLoading(false)
  }

  async function addTask(e) {
    e.preventDefault()
    if (!newTask.trim()) return

    const { data, error } = await supabase
      .from('tasks')
      .insert([{ title: newTask }])
      .select()

    if (error) {
      console.error('Erro ao criar tarefa', error)
      alert('Erro ao criar tarefa. Verifique as políticas do banco (RLS).')
    } else if (data) {
      setTasks([data[0], ...tasks])
      setNewTask('')
    }
  }

  async function toggleTask(task) {
    const { error } = await supabase
      .from('tasks')
      .update({ is_completed: !task.is_completed })
      .eq('id', task.id)

    if (error) {
      console.error('Erro ao atualizar tarefa', error)
    } else {
      setTasks(tasks.map(t => t.id === task.id ? { ...t, is_completed: !task.is_completed } : t))
    }
  }

  async function deleteTask(id) {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Erro ao deletar tarefa', error)
    } else {
      setTasks(tasks.filter(t => t.id !== id))
    }
  }

  return (
    <div className="container">
      <div className="app-card">
        <h1>Minhas Tarefas</h1>
        
        <form onSubmit={addTask} className="task-form">
          <input 
            type="text" 
            placeholder="Adicione uma nova tarefa..." 
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
          />
          <button type="submit">Adicionar</button>
        </form>

        {loading ? (
          <p className="loading">Carregando...</p>
        ) : (
          <ul className="task-list">
            {tasks.map(task => (
              <li key={task.id} className={task.is_completed ? 'completed' : ''}>
                <div className="task-content" onClick={() => toggleTask(task)}>
                  <input 
                    type="checkbox" 
                    checked={task.is_completed} 
                    onChange={() => {}} 
                  />
                  <span>{task.title}</span>
                </div>
                <button className="delete-btn" onClick={(e) => {
                  e.stopPropagation();
                  deleteTask(task.id);
                }}>Excluir</button>
              </li>
            ))}
            {tasks.length === 0 && <p className="empty-state">Nenhuma tarefa encontrada.</p>}
          </ul>
        )}
      </div>
    </div>
  )
}
