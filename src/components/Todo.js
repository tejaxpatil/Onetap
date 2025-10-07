// src/components/Todo.js

import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  where, 
  deleteDoc,
  updateDoc,
  doc
} from 'firebase/firestore';
import { FaTrash } from 'react-icons/fa'; // Import trash icon
import './Todo.css';

const Todo = () => {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  
  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      const q = query(collection(db, 'todos'), where('uid', '==', user.uid));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const todosArray = [];
        querySnapshot.forEach((doc) => {
          todosArray.push({ ...doc.data(), id: doc.id });
        });
        setTodos(todosArray);
      });
      return () => unsubscribe();
    }
  }, []);

  const addTodo = async (e) => {
    e.preventDefault();
    if (newTodo.trim() === '') return;
    const user = auth.currentUser;
    await addDoc(collection(db, 'todos'), {
      text: newTodo,
      completed: false,
      uid: user.uid
    });
    setNewTodo('');
  };
  
  const toggleComplete = async (todo) => {
    await updateDoc(doc(db, 'todos', todo.id), {
      completed: !todo.completed
    });
  };

  const deleteTodo = async (id) => {
    await deleteDoc(doc(db, 'todos', id));
  };

  return (
    <div className="todo-container">
      <h2>My To-Do List</h2>
      <form onSubmit={addTodo} className="todo-form">
        <input 
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Add a new task..."
        />
        <button type="submit">Add</button>
      </form>
      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <div className="checkbox" onClick={() => toggleComplete(todo)}></div>
            <span className="todo-text" onClick={() => toggleComplete(todo)}>{todo.text}</span>
            <button onClick={() => deleteTodo(todo.id)} className="delete-btn">
              <FaTrash />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Todo;