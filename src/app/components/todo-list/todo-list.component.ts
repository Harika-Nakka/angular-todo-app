import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { first } from 'rxjs/operators';

import { TodoService } from '../../services/todo';
import { AuthService } from '../../services/auth';
import { Todo } from '../../models/todo.model';

@Component({
  selector: 'app-todo-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-list.component.html',
  styleUrls: ['./todo-list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TodoListComponent implements OnInit {
  todos: Todo[] = [];
  newTodoTitle = '';

  constructor(
    private todoService: TodoService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void { //called when component loads first time
    // Only load todos in browser and if user is logged in
    if (isPlatformBrowser(this.platformId) && this.authService.isLoggedIn()) {
      this.loadTodos();
    }
  }

  loadTodos(): void {
    this.todoService.getTodos().subscribe({
      next: (todos) => {
        this.todos = todos.map(todo => ({
          ...todo,
          isEditing: false,
          editTitle: todo.title
        }));
        this.cdr.markForCheck(); // Manually trigger change detection since we're using OnPush strategy
      },
      error: (err) => {
        if (err.status === 401) {
          this.authService.logout();
          this.router.navigate(['/login']);
        }
      }
    });
  }

  addTodo(): void {
  if (!this.newTodoTitle.trim()) return;

  this.todoService.createTodo(this.newTodoTitle).subscribe({
    next: (todo) => {
      const newTodo = {
        ...todo,
        isEditing: false,
        editTitle: todo.title
      };
      this.todos = [newTodo, ...this.todos];
      this.newTodoTitle = '';
      this.cdr.markForCheck();
    },
    error: (err) => {
      console.error('Add failed:', err);
      this.cdr.markForCheck();
    }
  });
}


  startEdit(todo: Todo): void {
    todo.isEditing = true;
    todo.editTitle = todo.title;
    // Store original completed state to restore on cancel
    todo.originalCompleted = todo.completed;
  }

  cancelEdit(todo: Todo): void {
    // Restore original values when canceling
    todo.editTitle = todo.title;
    todo.completed = todo.originalCompleted ?? todo.completed;
    todo.isEditing = false;
    this.cdr.markForCheck();
  }

  saveEdit(todo: Todo): void {
    this.todoService
      .updateTodo(todo.id, todo.editTitle!, todo.completed)
      .pipe(first())
      .subscribe({
        next: (updated) => {
          todo.title = updated.title;
          todo.completed = updated.completed;
          todo.isEditing = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Save failed:', err);
          this.cdr.detectChanges();
        }
      });
  }

  toggleCompleted(todo: Todo): void {
  if (todo.isEditing) return;

  this.todoService
    .updateTodo(todo.id, todo.title, !todo.completed)
    .subscribe({
      next: updated => {
        todo.completed = updated.completed;
        this.cdr.markForCheck();
      },
      error: err => {
        console.error('Toggle failed:', err);
        this.cdr.markForCheck();
      }
    });
}

  deleteTodo(id: number): void {
    this.todoService.deleteTodo(id)
      .pipe(first()) // Automatically unsubscribe after first response
      .subscribe({
        next: () => {
          const updatedTodos = this.todos.filter(t => t.id !== id);
          this.todos = [...updatedTodos];
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Delete failed:', err);
          this.cdr.detectChanges();
        }
      });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}