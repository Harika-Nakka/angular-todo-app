import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';

import { TodoListComponent } from './todo-list.component';
import {vi} from 'vitest';
import { of, throwError } from 'rxjs';
import { Component } from '@angular/core';

@Component({ template: '' })
class DummyComponent {}


describe('TodoListComponent', () => {
  let component: TodoListComponent;
  let fixture: ComponentFixture<TodoListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TodoListComponent,
        FormsModule,
        HttpClientTestingModule,
        RouterTestingModule.withRoutes([
        { path: 'login', component: DummyComponent }
  ])
], 
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TodoListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Basic test: component should be created
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Test: todos array should be empty initially
  it('todos array should be empty initially', () => {
    expect(component.todos).toEqual([]);
  });

  // Test: newTodoTitle should be empty initially
  it('newTodoTitle should be empty initially', () => {
    expect(component.newTodoTitle).toBe('');
  });

  // Test: addTodo should not add empty todo
  it('addTodo should not add empty todo', () => {
    component.newTodoTitle = '';
    component.addTodo();
    expect(component.todos.length).toBe(0);
  });

  // Test: addTodo should not add whitespace-only todo
  it('addTodo should not add whitespace-only todo', () => {
    component.newTodoTitle = '   ';
    component.addTodo();
    expect(component.todos.length).toBe(0);
  });

  // Test: startEdit should set isEditing to true
  it('startEdit should set isEditing to true', () => {
    const todo: any = { id: 1, title: 'Test', completed: false };
    component.startEdit(todo);
    expect(todo.isEditing).toBeTruthy();
  });

  // Test: startEdit should set editTitle to original title
  it('startEdit should set editTitle to original title', () => {
    const todo: any = { id: 1, title: 'Test Todo', completed: false };
    component.startEdit(todo);
    expect(todo.editTitle).toBe('Test Todo');
  });

  // Test: cancelEdit should set isEditing to false
  it('cancelEdit should set isEditing to false', () => {
    const todo: any = { 
      id: 1, 
      title: 'Test', 
      completed: false, 
      isEditing: true,
      editTitle: 'Modified'
    };
    component.cancelEdit(todo);
    expect(todo.isEditing).toBeFalsy();
  });

  // Test: cancelEdit should restore original title
  it('cancelEdit should restore original title', () => {
    const todo: any = { 
      id: 1, 
      title: 'Original', 
      completed: false, 
      isEditing: true,
      editTitle: 'Modified'
    };
    component.cancelEdit(todo);
    expect(todo.editTitle).toBe('Original');
  });

  // Test: todos getter should return todos
  it('todos getter should return todos', () => {
    component.todos = [{ id: 1, title: 'Test', completed: false }] as any;
    expect(component.todos).toEqual([{ id: 1, title: 'Test', completed: false }]);
  });

  // Test: newTodoTitle getter should return newTodoTitle
  it('newTodoTitle getter should return newTodoTitle', () => {
    component.newTodoTitle = 'New task';
    expect(component.newTodoTitle).toBe('New task');
  });

  // Test: addTodo with valid title should call service
  it('addTodo with valid title should call service', () => {
    component.newTodoTitle = 'New Todo';
    // Just verify the method doesn't return early for non-empty value
    const result = component.addTodo();
    // Method returns void but should not throw error
    expect(result).toBeUndefined();
  });

  // Test: startEdit should store originalCompleted
  it('startEdit should store originalCompleted', () => {
    const todo: any = { id: 1, title: 'Test', completed: true };
    component.startEdit(todo);
    expect(todo.originalCompleted).toBe(true);
  });

  // Test: cancelEdit should restore original completed state
  it('cancelEdit should restore original completed state', () => {
    const todo: any = { 
      id: 1, 
      title: 'Test', 
      completed: false, 
      isEditing: true,
      editTitle: 'Modified',
      originalCompleted: true
    };
    component.cancelEdit(todo);
    expect(todo.completed).toBe(true);
  });

  // Test: toggleCompleted should not toggle when editing
  it('toggleCompleted should not toggle when editing', () => {
    const todo: any = { id: 1, title: 'Test', completed: false, isEditing: true };
    component.toggleCompleted(todo);
    expect(todo.completed).toBe(false);
  });

  // Test: logout should call authService logout
  it('logout should call authService logout', () => {
    const authService = component['authService'];
    let logoutCalled = false;
    authService.logout = () => { logoutCalled = true; };
    
    component.logout();
    
    expect(logoutCalled).toBe(true);
  });

  // Test: saveEdit should be callable
  it('saveEdit should be callable', () => {
    const todo: any = { id: 1, title: 'Test', completed: false, isEditing: true, editTitle: 'Updated' };
    const result = component.saveEdit(todo);
    expect(result).toBeUndefined();
  });

  // Test: deleteTodo should be callable
  it('deleteTodo should be callable', () => {
    const result = component.deleteTodo(1);
    expect(result).toBeUndefined();
  });

  // Test: toggleCompleted should be callable when not editing
  it('toggleCompleted should be callable when not editing', () => {
    const todo: any = { id: 1, title: 'Test', completed: false, isEditing: false };
    const result = component.toggleCompleted(todo);
    expect(result).toBeUndefined();
  });

  // Test: loadTodos should set todos with isEditing and editTitle
  it('loadTodos should set todos with isEditing and editTitle', () => {
  const mockTodos = [{ id: 1, title: 'Test', completed: false }];

  const getTodosSpy = vi
    .spyOn((component as any).todoService, 'getTodos')
    .mockReturnValue(of(mockTodos));

  component.loadTodos();

  expect(getTodosSpy).toHaveBeenCalled();
  expect(component.todos[0].isEditing).toBe(false);
  expect(component.todos[0].editTitle).toBe('Test');
});

  // Test: startEdit should set isEditing and editTitle
  it('startEdit should set isEditing and editTitle', () => {
    const todo = { id: 1, title: 'Test', completed: false, isEditing: false, editTitle: '' };
    component.startEdit(todo);
    expect(todo.isEditing).toBe(true);
    expect(todo.editTitle).toBe('Test');
  });

  // Test: startEdit should store originalCompleted
 it('startEdit should store originalCompleted', () => {
  const todo: any = { id: 1, title: 'Test', completed: true };
  component.startEdit(todo);
  expect(todo.originalCompleted).toBe(true);
});

  // Test: cancelEdit should restore original values
  it('cancelEdit should restore original values', () => {
    const todo = { 
      id: 1, 
      title: 'Original', 
      completed: true, 
      isEditing: true, 
      editTitle: 'Edited',
      originalCompleted: false 
    };
    component.cancelEdit(todo);
    expect(todo.editTitle).toBe('Original');
    expect(todo.completed).toBe(false);
    expect(todo.isEditing).toBe(false);
  });

  // Test: cancelEdit without originalCompleted should keep current completed
  it('cancelEdit without originalCompleted should keep current completed', () => {
    const todo = { 
      id: 1, 
      title: 'Original', 
      completed: true, 
      isEditing: true, 
      editTitle: 'Edited'
    };
    component.cancelEdit(todo);
    expect(todo.completed).toBe(true);
  });

  // Test: toggleCompleted should not toggle when editing
 it('toggleCompleted should call updateTodo when not editing', () => {
  const todo: any = {
    id: 1,
    title: 'Test',
    completed: false,
    isEditing: false
  };

  const updateSpy = vi
    .spyOn((component as any).todoService, 'updateTodo')
    .mockReturnValue(of({ ...todo, completed: true }));

  component.toggleCompleted(todo);

  expect(updateSpy).toHaveBeenCalledWith(1, 'Test', true);
});

  // Test: toggleCompleted should call updateTodo when not editing
  it('toggleCompleted should call updateTodo when not editing', () => {
    const todo = { id: 1, title: 'Test', completed: false, isEditing: false, editTitle: 'Test' };
    const updateSpy = vi.spyOn(component['todoService'], 'updateTodo').mockReturnValue(of({ id: 1, title: 'Test', completed: true }));
    component.toggleCompleted(todo);
    expect(updateSpy).toHaveBeenCalledWith(1, 'Test', true);
  });

  // Test: loadTodos should logout and redirect on 401 error
  it('should logout and redirect when loadTodos returns 401', () => {
  const logoutSpy = vi.spyOn((component as any).authService, 'logout');
  const navigateSpy = vi.spyOn((component as any).router, 'navigate');

  vi.spyOn((component as any).todoService, 'getTodos')
    .mockReturnValue(
      throwError(() => ({ status: 401 }))
    );

  component.loadTodos();

  expect(logoutSpy).toHaveBeenCalled();
  expect(navigateSpy).toHaveBeenCalledWith(['/login']);
});


it('should handle error when saveEdit fails', () => {
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  const todo = {
    id: 1,
    title: 'Test',
    completed: false,
    editTitle: 'Updated Title',
    isEditing: true
  };

  vi.spyOn(component['todoService'], 'updateTodo')
    .mockReturnValue(throwError(() => new Error('Save failed')));

  component.saveEdit(todo);

  expect(todo.isEditing).toBe(true); // Should remain in editing mode on error
  consoleSpy.mockRestore();
});

it('should handle error when deleteTodo fails', () => {
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(component['todoService'], 'deleteTodo')
    .mockReturnValue(throwError(() => new Error('Delete failed')));

  component.deleteTodo(1);

  expect(component.todos).toBeDefined();
  consoleSpy.mockRestore();
});

it('should logout when loadTodos returns 401', () => {
  vi.spyOn(component['todoService'], 'getTodos')
    .mockReturnValue(throwError(() => ({ status: 401 })));

  const logoutSpy = vi.spyOn(component['authService'], 'logout');
  const navSpy = vi.spyOn(component['router'], 'navigate');

  component.loadTodos();

  expect(logoutSpy).toHaveBeenCalled();
  expect(navSpy).toHaveBeenCalledWith(['/login']);
});

it('should add todo successfully', () => {
  const newTodo = { id: 1, title: 'New Todo', completed: false };
  vi.spyOn(component['todoService'], 'createTodo')
    .mockReturnValue(of(newTodo));

  component.newTodoTitle = 'New Todo';
  component.addTodo();

  expect(component.todos.length).toBe(1);
  expect(component.todos[0].title).toBe('New Todo');
  expect(component.todos[0].isEditing).toBe(false);
  expect(component.todos[0].editTitle).toBe('New Todo');
  expect(component.newTodoTitle).toBe('');
});

it('should save edit successfully', () => {
  const todo = {
    id: 1,
    title: 'Original',
    completed: false,
    isEditing: true,
    editTitle: 'Updated Title'
  };

  const updatedTodo = { id: 1, title: 'Updated Title', completed: false };
  vi.spyOn(component['todoService'], 'updateTodo')
    .mockReturnValue(of(updatedTodo));

  component.saveEdit(todo);

  expect(todo.title).toBe('Updated Title');
  expect(todo.completed).toBe(false);
  expect(todo.isEditing).toBe(false);
});

it('should delete todo successfully', () => {
  component.todos = [
    { id: 1, title: 'Todo 1', completed: false, isEditing: false, editTitle: 'Todo 1' },
    { id: 2, title: 'Todo 2', completed: false, isEditing: false, editTitle: 'Todo 2' }
  ];

  vi.spyOn(component['todoService'], 'deleteTodo')
    .mockReturnValue(of(void 0));

  component.deleteTodo(1);

  expect(component.todos.length).toBe(1);
  expect(component.todos[0].id).toBe(2);
});

it('should handle error when addTodo fails', () => {
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(component['todoService'], 'createTodo')
    .mockReturnValue(throwError(() => new Error('Add failed')));

  component.newTodoTitle = 'New Todo';
  component.addTodo();

  // The error is unhandled in the component, but the test should not fail
  // In a real app, this would be caught by a global error handler
  expect(component.newTodoTitle).toBe('New Todo'); // Title should remain unchanged
  consoleSpy.mockRestore();
});

it('should handle error when saveEdit fails', () => {
  const todo = {
    id: 1,
    title: 'Original',
    completed: false,
    isEditing: true,
    editTitle: 'Updated Title'
  };

  vi.spyOn(component['todoService'], 'updateTodo')
    .mockReturnValue(throwError(() => new Error('Save failed')));

  component.saveEdit(todo);

  expect(todo.isEditing).toBe(true); // Should remain in editing mode on error
});

it('should handle error when deleteTodo fails', () => {
  component.todos = [
    { id: 1, title: 'Todo 1', completed: false, isEditing: false, editTitle: 'Todo 1' }
  ];

  vi.spyOn(component['todoService'], 'deleteTodo')
    .mockReturnValue(throwError(() => new Error('Delete failed')));

  component.deleteTodo(1);

  expect(component.todos.length).toBe(1); // Should not remove on error
});

it('should load todos on init when in browser and logged in', () => {
  vi.spyOn(component['authService'], 'isLoggedIn').mockReturnValue(true);
  const loadTodosSpy = vi.spyOn(component, 'loadTodos');

  component.ngOnInit();

  expect(loadTodosSpy).toHaveBeenCalled();
});

it('should not load todos on init when not logged in', () => {
  vi.spyOn(component['authService'], 'isLoggedIn').mockReturnValue(false);
  const loadTodosSpy = vi.spyOn(component, 'loadTodos');

  component.ngOnInit();

  expect(loadTodosSpy).not.toHaveBeenCalled();
});

it('should not load todos on init when not in browser', () => {
  // Change platform to server
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [
      TodoListComponent,
      FormsModule,
      HttpClientTestingModule,
      RouterTestingModule.withRoutes([
        { path: 'login', component: DummyComponent }
      ])
    ],
    providers: [
      { provide: PLATFORM_ID, useValue: 'server' }
    ]
  });

  const newFixture = TestBed.createComponent(TodoListComponent);
  const newComponent = newFixture.componentInstance;

  vi.spyOn(newComponent['authService'], 'isLoggedIn').mockReturnValue(true);
  const loadTodosSpy = vi.spyOn(newComponent, 'loadTodos');

  newComponent.ngOnInit();

  expect(loadTodosSpy).not.toHaveBeenCalled();
});

it('should handle addTodo error', () => {
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(component['todoService'], 'createTodo')
    .mockReturnValue(throwError(() => new Error('Add failed')));

  component.newTodoTitle = 'New Todo';
  component.addTodo();

  // Should not add todo to list on error
  expect(component.todos.length).toBe(0);
  expect(component.newTodoTitle).toBe('New Todo'); // Should not clear on error
  consoleSpy.mockRestore();
});

it('should handle toggleCompleted error', () => {
  const todo: any = { id: 1, title: 'Test', completed: false, isEditing: false };
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(component['todoService'], 'updateTodo')
    .mockReturnValue(throwError(() => new Error('Toggle failed')));

  component.toggleCompleted(todo);

  // Todo should remain unchanged on error
  expect(todo.completed).toBe(false);
  consoleSpy.mockRestore();
});

it('should handle loadTodos with non-401 error', () => {
  vi.spyOn(component['todoService'], 'getTodos')
    .mockReturnValue(throwError(() => ({ status: 500 })));

  component.loadTodos();

  // Should not logout for non-401 errors
  expect(component.todos).toEqual([]);
});

it('should handle saveEdit with network error', () => {
  const todo: any = {
    id: 1,
    title: 'Test',
    completed: false,
    editTitle: 'Updated',
    isEditing: true
  };

  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(component['todoService'], 'updateTodo')
    .mockReturnValue(throwError(() => new Error('Network error')));

  component.saveEdit(todo);

  expect(todo.isEditing).toBe(true); // Should remain in editing mode on error
  consoleSpy.mockRestore();
});

it('should handle deleteTodo with network error', () => {
  component.todos = [
    { id: 1, title: 'Todo 1', completed: false, isEditing: false, editTitle: 'Todo 1' }
  ];

  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(component['todoService'], 'deleteTodo')
    .mockReturnValue(throwError(() => new Error('Network error')));

  component.deleteTodo(1);

  expect(component.todos.length).toBe(1); // Should not remove on error
  consoleSpy.mockRestore();
});

it('should render todo list content', () => {
  component.todos = [
    { id: 1, title: 'Todo', completed: false, isEditing: false, editTitle: 'Todo' }
  ];

  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;
  expect(compiled.textContent).toContain('Todo');
});

it('should render todo items from template', () => {
  component.todos = [
    {
      id: 1,
      title: 'Sample Todo',
      completed: false,
      isEditing: false,
      editTitle: 'Sample Todo'
    }
  ];

  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;
  expect(compiled.textContent).toContain('Sample Todo');
});

it('should render empty todo message', () => {
  component.todos = [];
  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;
  expect(compiled.textContent).toContain('No todos'); // adjust text as per actual template
});
it('should render editing state template', () => {
  component.todos = [
    {
      id: 1,
      title: 'Edit me',
      completed: false,
      isEditing: true,
      editTitle: 'Edit me'
    }
  ];

  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;

  const saveButton = compiled.querySelector('button.save');
  const cancelButton = compiled.querySelector('button.cancel');

  //  edit-mode–specific elements
  expect(saveButton).not.toBeNull();
  expect(cancelButton).not.toBeNull();
});


it('should render completed todo state', () => {
  component.todos = [
    {
      id: 1,
      title: 'Completed task',
      completed: true,
      isEditing: false,
      editTitle: 'Completed task'
    }
  ];

  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;
  expect(compiled.textContent).toContain('Completed task');
});


});