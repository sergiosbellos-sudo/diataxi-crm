"use client";

import React, { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { createClient } from "@/lib/supabase/client";
import { PRIORITY_LABELS, PRIORITY_BADGE, type TaskPriority, type TaskStatus } from "@/types/database";
import Link from "next/link";

const STATUS_TO_COLUMN: Record<TaskStatus | 'cancelled', string> = {
  pending: "to_do",
  in_progress: "in_progress",
  completed: "done",
  cancelled: "done" // hide cancelled or put in done
};

const COLUMN_TO_STATUS: Record<string, TaskStatus> = {
  to_do: "pending",
  in_progress: "in_progress",
  done: "completed",
};

const defaultColumns = {
  "to_do": {
    id: "to_do",
    title: "TO DO",
    color: "bg-gray-300",
    textColor: "text-gray-700",
    badgeBg: "bg-gray-100",
    badgeText: "text-gray-400",
    taskIds: [],
  },
  "in_progress": {
    id: "in_progress",
    title: "IN PROGRESS",
    color: "bg-blue-400",
    textColor: "text-gray-700",
    badgeBg: "bg-blue-50",
    badgeText: "text-blue-600",
    taskIds: [],
  },
  "done": {
    id: "done",
    title: "DONE",
    color: "bg-green-400",
    textColor: "text-gray-700",
    badgeBg: "bg-gray-100",
    badgeText: "text-gray-400",
    taskIds: [],
  },
};

type KanbanData = {
  columns: typeof defaultColumns;
  tasks: Record<string, any>;
  columnOrder: string[];
}

export default function TasksPage() {
  const [data, setData] = useState<KanbanData>({
    columns: defaultColumns,
    tasks: {},
    columnOrder: ["to_do", "in_progress", "done"],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      const supabase = createClient()
      const { data: dbTasks } = await supabase
        .from('tasks')
        .select('*, client:clients(full_name, client_type)')
        .order('created_at', { ascending: false })

      if (!dbTasks) return

      const newTasks: Record<string, any> = {}
      const newColumns = JSON.parse(JSON.stringify(defaultColumns))

      dbTasks.forEach((task: any) => {
        newTasks[task.id] = task
        const colId = STATUS_TO_COLUMN[task.status as TaskStatus] || 'to_do'
        newColumns[colId].taskIds.push(task.id)
      })

      setData({
        columns: newColumns,
        tasks: newTasks,
        columnOrder: ["to_do", "in_progress", "done"],
      })
      setLoading(false)
    }

    fetchTasks()

    const supabase = createClient()
    const subscription = supabase
      .channel('public:tasks')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        fetchTasks()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(subscription)
    }
  }, [])

  const onDragEnd = async (result: any) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const start = data.columns[source.droppableId as keyof typeof data.columns];
    const finish = data.columns[destination.droppableId as keyof typeof data.columns];

    // Optimistic UI update
    if (start === finish) {
      const newTaskIds = Array.from(start.taskIds);
      newTaskIds.splice(source.index, 1);
      newTaskIds.splice(destination.index, 0, draggableId);
      const newColumn = { ...start, taskIds: newTaskIds };
      setData({ ...data, columns: { ...data.columns, [newColumn.id]: newColumn } });
      return; // Order not persisted in DB for now
    }

    // Moving from one list to another
    const startTaskIds = Array.from(start.taskIds);
    startTaskIds.splice(source.index, 1);
    const newStart = { ...start, taskIds: startTaskIds };

    const finishTaskIds = Array.from(finish.taskIds);
    finishTaskIds.splice(destination.index, 0, draggableId);
    const newFinish = { ...finish, taskIds: finishTaskIds };

    setData({
      ...data,
      columns: { ...data.columns, [newStart.id]: newStart, [newFinish.id]: newFinish },
    });

    // Update DB status
    const newStatus = COLUMN_TO_STATUS[destination.droppableId];
    if (newStatus) {
      const supabase = createClient();
      await supabase.from('tasks').update({ status: newStatus }).eq('id', draggableId);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-gray-500">Φόρτωση Kanban...</div>
  }

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Εργασίες</h1>
          <p className="text-sm text-gray-500 mt-1">Διαχείριση των tasks όλων των πελατών σε μορφή Kanban</p>
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 flex gap-6 overflow-x-auto pb-4 items-start">
          {data.columnOrder.map((columnId) => {
            const column = data.columns[columnId as keyof typeof data.columns];
            const tasks = column.taskIds.map((taskId) => data.tasks[taskId]);

            return (
              <div key={column.id} className="w-80 flex-shrink-0 flex flex-col gap-3">
                <div className="flex items-center justify-between mb-3 px-1">
                  <h2 className={`font-bold text-[13px] tracking-wide flex items-center gap-2 ${column.textColor}`}>
                    <span className={`w-2 h-2 rounded-full ${column.color}`}></span>
                    {column.title}
                  </h2>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${column.badgeBg} ${column.badgeText}`}>
                    {tasks.length}
                  </span>
                </div>
                
                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 min-h-[150px] p-2 -m-2 transition-colors rounded-xl ${snapshot.isDraggingOver ? 'bg-gray-50/50 border border-dashed border-gray-200' : ''}`}
                    >
                      {tasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`mb-3 p-4 rounded-xl shadow-sm border transition-all ${snapshot.isDragging ? 'bg-white shadow-lg border-blue-200 ring-2 ring-blue-50 rotate-2' : column.id === 'done' ? 'bg-gray-50 border-gray-100 opacity-70' : 'bg-white border-gray-100 hover:shadow-md'}`}
                            >
                              <div className="flex gap-2 mb-2 flex-wrap">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${PRIORITY_BADGE[task.priority as TaskPriority]}`}>
                                  {PRIORITY_LABELS[task.priority as TaskPriority]}
                                </span>
                                {task.client && (
                                  <Link href={`/clients/${task.client_id}`} className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors">
                                    {task.client.full_name}
                                  </Link>
                                )}
                              </div>
                              
                              <h3 className={`text-sm font-semibold mb-1 ${column.id === 'done' ? 'text-gray-500 line-through' : ''}`}>
                                {task.title}
                              </h3>
                              
                              {task.description && (
                                <p className="text-xs text-gray-500 mb-3 line-clamp-2">{task.description}</p>
                              )}
                              
                              <div className="flex items-center justify-between text-xs text-gray-400 mt-3 border-t border-gray-50 pt-2">
                                <span>{task.due_date ? new Date(task.due_date).toLocaleDateString('el-GR') : 'Χωρίς προθεσμία'}</span>
                                {task.created_by && (
                                  <div className="flex items-center gap-1.5" title={`Ανατέθηκε από: ${task.created_by}`}>
                                    <div className="w-5 h-5 rounded-full bg-gray-200 border border-white flex items-center justify-center text-[8px] font-bold text-gray-600">
                                      {task.created_by.charAt(0)}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}
