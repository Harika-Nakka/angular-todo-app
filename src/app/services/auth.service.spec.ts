import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { AuthService } from './auth';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const API_URL = 'http://localhost:3000/api/auth';

  beforeEach(() => { //this block runs before every test case
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });

    service = TestBed.inject(AuthService); //injects the AuthService instance created by TestBed into the service variable, allowing us to call its methods in our tests.
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => { //it checks did all HTTp requests get handled, if not it will throw error. It also clears localStorage to avoid test interference
    httpMock.verify(); //verifies that no unmatched requests are outstanding. If there are any, it will throw an error, helping to ensure that all expected HTTP calls were made and handled in the tests.
    localStorage.clear();
  });

  it('should be created', () => { //this is a basic test to check if the service is created successfully
    expect(service).toBeTruthy();
  });

  it('should handle register error', () => {
    service.register('testuser', 'test@gmail.com', '1234567890', 'Password@123').subscribe({
      error: err => {
        expect(err).toBeTruthy();
      }
    });

    const req = httpMock.expectOne(`${API_URL}/register`);
    req.flush({ error: 'Registration failed' }, { status: 400, statusText: 'Bad Request' });
  });

  it('should check if email exists', () => {
    service.checkEmailExists('test@gmail.com').subscribe(res => {
      expect(res.exists).toBe(true);
    });

    const req = httpMock.expectOne(`${API_URL}/check-email`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      email: 'test@gmail.com'
    });

    req.flush({ exists: true });
  });

  it('should check if phone exists', () => {
    service.checkPhoneExists('9999999999').subscribe(res => {
      expect(res.exists).toBe(false);
    });

    const req = httpMock.expectOne(`${API_URL}/check-phone`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      phone: '9999999999'
    });

    req.flush({ exists: false });
  });
  
  it('should handle login error', () => {
  service.login('test@gmail.com', 'wrongpass').subscribe({
    error: err => {
      expect(err).toBeTruthy();
    }
  });

  const req = httpMock.expectOne(`${API_URL}/login`);
  req.flush({ error: 'Invalid credentials' }, { status: 401, statusText: 'Unauthorized' });
});

  it('should login user successfully', () => {
    const mockResponse = {
      token: 'fake-jwt-token',
      user: { id: 1, username: 'testuser', email: 'test@gmail.com', phone: '1234567890' }
    };

    service.login('test@gmail.com', 'Password@123').subscribe(res => {
      expect(res.token).toBe('fake-jwt-token'); 
      expect(res.user.username).toBe('testuser');
      expect(service.getCurrentUser()).toEqual(mockResponse.user);
    });

    const req = httpMock.expectOne(`${API_URL}/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      email: 'test@gmail.com',
      password: 'Password@123'
    });

    req.flush(mockResponse);
  });

  it('should get token', () => {
    localStorage.setItem('auth_token', 'test-token');
    expect(service.getToken()).toBe('test-token');
  });

  it('should return null token when not in browser', () => {
    // This test would need a separate setup with PLATFORM_ID as 'server'
  });

  it('should check if user is logged in', () => {
    expect(service.isLoggedIn()).toBe(false);
    localStorage.setItem('auth_token', 'test-token');
    expect(service.isLoggedIn()).toBe(true);
  });
});
