import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Todo } from '../models/todo.model';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private baseUrl = 'http://localhost:3000/api/todos';

  constructor(private http: HttpClient) {}

  // GET - Fetch all todos
  getTodos() {
    return this.http.get<Todo[]>(this.baseUrl);
  }

  // POST - Create a new todo
  createTodo(title: string) {
    return this.http.post<Todo>(`${this.baseUrl}/create`, { title });
  }

  // DELETE - Remove a todo
  deleteTodo(id: number) {
    return this.http.delete<void>(`${this.baseUrl}/${id}/remove`);
  }

  // PUT - Update a todo
  updateTodo(id: number, title: string, completed: boolean) {
    return this.http.put<Todo>(`${this.baseUrl}/${id}/edit`, {
      title,
      completed
    });
  }
}