import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class InternshipService {
  private API = 'http://localhost:5000/api/internships';

  constructor(private http: HttpClient) {}

  private headers() {
    const token = localStorage.getItem('token') || '';
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
      }),
    };
  }

  getAll() {
    return this.http.get<any[]>(this.API, this.headers());
  }

  create(data: any) {
    return this.http.post<any>(this.API, data, this.headers());
  }

  update(id: string, data: any) {
    return this.http.put<any>(`${this.API}/${id}`, data, this.headers());
  }

  delete(id: string) {
    return this.http.delete(`${this.API}/${id}`, this.headers());
  }
}