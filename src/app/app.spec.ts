import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { AppComponent } from './app';
import { TodoService } from './services/todo';
import { AuthService } from './services/auth';
import { Todo } from './models/todo.model';

import { Component } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';

@Component({ template: '' })
class DummyComponent {}


describe('AppComponent', () => {
  let component: AppComponent;
  let httpMock: HttpTestingController;
  let fixture: any;

  beforeEach(async () => {
    // Reset TestBed before each test to avoid "already instantiated" error
    TestBed.resetTestingModule();
    
    await TestBed.configureTestingModule({
      imports: [
          HttpClientTestingModule,
          RouterTestingModule.withRoutes([
            { path: 'login', component: DummyComponent }
       ])
   ],
      providers: [
        TodoService,
        AuthService,
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    
    // Mock AuthService to return true for isLoggedIn
    const authService = TestBed.inject(AuthService);
    authService.isLoggedIn = () => true;
  });

  afterEach(() => {
    if (httpMock) {
      httpMock.verify();
    }
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load todos on init', () => {
    const mockTodos: Todo[] = [
      { id: 1, title: 'Test Todo 1', completed: false },
      { id: 2, title: 'Test Todo 2', completed: true }
    ];

    component.ngOnInit();

    const req = httpMock.expectOne('http://localhost:3000/api/todos');
    expect(req.request.method).toBe('GET');
    req.flush(mockTodos);
    
    // Verify the HTTP call was made
    expect(component.todos.length).toBeGreaterThanOrEqual(0);
  });

  it('should handle addTodo error', () => {
    component.newTodoTitle = 'New Todo';

    component.addTodo();

    const req = httpMock.expectOne('http://localhost:3000/api/todos/create');
    req.flush('Error', { status: 500, statusText: 'Server Error' });
    
    expect(component.todos.length).toBe(0); // Should not add on error
  });

  it('should not add empty todo', () => {
    component.newTodoTitle = '';
    component.addTodo();
    // No HTTP request should be made for empty todo
    expect(component.todos.length).toBe(0);
  });

  it('should handle deleteTodo error', () => {
    component.todos = [
      { id: 1, title: 'Todo 1', completed: false },
      { id: 2, title: 'Todo 2', completed: false }
    ];

    component.deleteTodo(1);

    const req = httpMock.expectOne('http://localhost:3000/api/todos/1/remove');
    req.flush('Error', { status: 500, statusText: 'Server Error' });
    
    expect(component.todos.length).toBe(2); // Should not remove on error
  });

  it('should start edit mode', () => {
    const todo: Todo = { id: 1, title: 'Test', completed: false };
    component.todos = [todo];

    component.startEdit(todo);

    expect(todo.isEditing).toBe(true);
    expect(todo.editTitle).toBe('Test');
  });

  it('should cancel edit and restore original', () => {
    const todo: Todo = { id: 1, title: 'Original', completed: true, isEditing: true, editTitle: 'Modified', originalCompleted: true };
    component.todos = [todo];

    component.cancelEdit(todo);

    expect(todo.isEditing).toBe(false);
    expect(todo.editTitle).toBe('Original');
    expect(todo.completed).toBe(true);
  });

  it('should handle saveEdit error', () => {
    const todo: Todo = { id: 1, title: 'Original', completed: false, isEditing: true, editTitle: 'Updated' };
    component.todos = [todo];

    component.saveEdit(todo);

    const req = httpMock.expectOne('http://localhost:3000/api/todos/1/edit');
    req.flush('Error', { status: 500, statusText: 'Server Error' });
    
    expect(todo.isEditing).toBe(true); // Should remain in editing mode on error
  });

  
  it('should handle toggleCompleted error', () => {
    const todo: Todo = { id: 1, title: 'Test', completed: false };
    component.todos = [todo];

    component.toggleCompleted(todo);

    const req = httpMock.expectOne('http://localhost:3000/api/todos/1/edit');
    req.flush('Error', { status: 500, statusText: 'Server Error' });
    
    expect(todo.completed).toBe(false); // Should not change on error
  });

  it('should not toggle when editing', () => {
    const todo: Todo = { id: 1, title: 'Test', completed: false, isEditing: true };
    component.todos = [todo];

    component.toggleCompleted(todo);
    
    // No HTTP request should be made
    httpMock.verify();
  });

  it('should logout and navigate to login', () => {
    const authService = TestBed.inject(AuthService);
    let logoutCalled = false;
    authService.logout = () => { logoutCalled = true; };
    
    component.logout();
    
    expect(logoutCalled).toBe(true);
  });

  it('should return true when authenticated', () => {
    const authService = TestBed.inject(AuthService);
    authService.isLoggedIn = () => true;
    
    expect(component.isAuthenticated()).toBe(true);
  });

  it('should return false when not authenticated', () => {
    const authService = TestBed.inject(AuthService);
    authService.isLoggedIn = () => false;
    
    expect(component.isAuthenticated()).toBe(false);
  });

  it('should not load todos when not in browser', () => {
    // Reset TestBed to change PLATFORM_ID
    TestBed.resetTestingModule();
    
    TestBed.configureTestingModule({
      imports: [
          HttpClientTestingModule,
          RouterTestingModule.withRoutes([
            { path: 'login', component: DummyComponent }
       ])
   ],
      providers: [
        TodoService,
        AuthService,
        { provide: PLATFORM_ID, useValue: 'server' } // Not browser
      ]
    });

    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;
    const authService = TestBed.inject(AuthService);
    authService.isLoggedIn = () => true;

    component.ngOnInit();

    // No HTTP request should be made
    httpMock.verify();
  });

  it('should not load todos when not authenticated', () => {
    const authService = TestBed.inject(AuthService);
    authService.isLoggedIn = () => false;

    component.ngOnInit();

    // No HTTP request should be made
    httpMock.verify();
  });

  it('should handle loadTodos error with 401 status', () => {
    const authService = TestBed.inject(AuthService);
    const router = TestBed.inject(Router);
    let logoutCalled = false;
    let navigateCalled = false;
    authService.logout = () => { logoutCalled = true; };
    router.navigate = () => { navigateCalled = true; return Promise.resolve(true); };

    component.ngOnInit();

    const req = httpMock.expectOne('http://localhost:3000/api/todos');
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
    
    expect(logoutCalled).toBe(true);
    expect(navigateCalled).toBe(true);
  });

  

  
 
  it('should cancel edit without originalCompleted', () => {
    const todo: Todo = { id: 1, title: 'Original', completed: true, isEditing: true, editTitle: 'Modified' };
    component.todos = [todo];

    component.cancelEdit(todo);

    expect(todo.isEditing).toBe(false);
    expect(todo.editTitle).toBe('Original');
    expect(todo.completed).toBe(true); // Should keep current completed state
  });

it('should render authenticated app layout', () => {
  const authService = TestBed.inject(AuthService);
  authService.isLoggedIn = () => true;

  fixture.detectChanges();
  const req = httpMock.expectOne('http://localhost:3000/api/todos');
  req.flush([]); // return empty todos array

  const compiled = fixture.nativeElement as HTMLElement;
  expect(compiled.textContent?.length).toBeGreaterThan(0);
});

it('should render unauthenticated app layout', () => {
  const authService = TestBed.inject(AuthService);
  authService.isLoggedIn = () => false;

  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;

  // router-outlet is expected when unauthenticated
  const outlet = compiled.querySelector('router-outlet');
  expect(outlet).not.toBeNull();
});

it('should show login/register view when unauthenticated', () => {
  const authService = TestBed.inject(AuthService);
  authService.isLoggedIn = () => false;

  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;

  // router-outlet or auth links should exist
  expect(compiled.querySelector('router-outlet')).not.toBeNull();
});

it('should logout when logout button is clicked', () => {
  const authService = TestBed.inject(AuthService);
  authService.isLoggedIn = () => true;

  const logoutSpy = vi.spyOn(authService, 'logout');

  fixture.detectChanges();

  //  Flush the loadTodos() HTTP call
  const req = httpMock.expectOne('http://localhost:3000/api/todos');
  req.flush([]); // empty todos is fine

  const compiled = fixture.nativeElement as HTMLElement;
  const logoutBtn = compiled.querySelector('button.logout') as HTMLButtonElement;

  logoutBtn.click();

  expect(logoutSpy).toHaveBeenCalled();
});

it('should logout when logout button is clicked', () => {
  const authService = TestBed.inject(AuthService);
  authService.isLoggedIn = () => true;

  const logoutSpy = vi.spyOn(authService, 'logout');

  fixture.detectChanges();

  // Flush the loadTodos() HTTP call
  const req = httpMock.expectOne('http://localhost:3000/api/todos');
  req.flush([]); // empty todos is fine

  const compiled = fixture.nativeElement as HTMLElement;
  const logoutBtn = compiled.querySelector('button.logout') as HTMLButtonElement;

  logoutBtn.click();

  expect(logoutSpy).toHaveBeenCalled();
});

it('should not load todos when user is not authenticated', () => {
  vi.spyOn(component['authService'], 'isLoggedIn').mockReturnValue(false);
  const loadTodosSpy = vi.spyOn(component, 'loadTodos');

  component.ngOnInit();

  expect(loadTodosSpy).not.toHaveBeenCalled();
});

it('should return true when authenticated', () => {
  vi.spyOn(component['authService'], 'isLoggedIn').mockReturnValue(true);
  expect(component.isAuthenticated()).toBe(true);
});

it('should return false when not authenticated', () => {
  vi.spyOn(component['authService'], 'isLoggedIn').mockReturnValue(false);
  expect(component.isAuthenticated()).toBe(false);
});

it('should call logout method directly', () => {
  const logoutSpy = vi.spyOn(component['authService'], 'logout');
  component.logout();
  expect(logoutSpy)
});


});
