import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TodoService } from './todo';
import { Todo } from '../models/todo.model';

describe('TodoService', () => { //all tests inside here belong to TodoService(it)
  let service: TodoService;
  let httpMock: HttpTestingController;

  beforeEach(() => { //this block runs before every test case
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TodoService]
    });

    service = TestBed.inject(TodoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => { //it checks did all HTTp requests get handled, if not it will throw error. It also clears localStorage to avoid test interference
    httpMock.verify();
  });

  it('should be created', () => { //this is a basic test to check if the service is created successfully
    expect(service).toBeTruthy(); //it() defines a test case, expect() is an assertion that checks if the service instance is truthy (i.e., it exists)
  });

  //GET /api/todos
  it('should fetch all todos', () => {
    const mockTodos: Todo[] = [
      { id: 1, title: 'Todo 1', completed: false },
      { id: 2, title: 'Todo 2', completed: true }
    ];

    service.getTodos().subscribe(todos => {
      expect(todos).toEqual(mockTodos);
      expect(todos.length).toBe(2);
    });

    const req = httpMock.expectOne('http://localhost:3000/api/todos');
    expect(req.request.method).toBe('GET');

    req.flush(mockTodos); //completes http request ,emits data to .subscribe()
  });

  // POST /api/todos/create
  it('should create a todo', () => {
    const newTodo: Todo = {
      id: 3,
      title: 'New Todo',
      completed: false
    };

    service.createTodo('New Todo').subscribe(todo => {
      expect(todo).toEqual(newTodo);
    });

    const req = httpMock.expectOne('http://localhost:3000/api/todos/create');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'New Todo' });

    req.flush(newTodo);
  });

  // PUT /api/todos/:id/edit
  it('should update a todo', () => {
    const updatedTodo: Todo = {
      id: 1,
      title: 'Updated Todo',
      completed: true
    };

    service.updateTodo(1, 'Updated Todo', true).subscribe(todo => {
      expect(todo).toEqual(updatedTodo);
    });

    const req = httpMock.expectOne('http://localhost:3000/api/todos/1/edit');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      title: 'Updated Todo',
      completed: true
    });

    req.flush(updatedTodo);
  });

  //  DELETE /api/todos/:id/remove
  it('should delete a todo', () => {
    service.deleteTodo(1).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne('http://localhost:3000/api/todos/1/remove');
    expect(req.request.method).toBe('DELETE');

    req.flush(null);
  });
});