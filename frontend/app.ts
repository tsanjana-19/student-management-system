import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface Student {
  _id?: string; name: string; email: string; phone: string; course: string;
  year: number; attendance: number; marks: number;
}

@Component({ selector: 'app-root', standalone: true, imports: [CommonModule, FormsModule], templateUrl: './app.html' })
export class AppComponent implements OnInit {
  private http = inject(HttpClient);
  private api = 'http://localhost:3000/api';
  students: Student[] = [];
  token = localStorage.getItem('sms_token') || '';
  message = '';
  isRegister = false;
  auth = { name: '', email: '', password: '' };
  editingId = '';
  searchTerm = '';
  get filteredStudents() {
    const q = this.searchTerm.trim().toLowerCase();
    return q ? this.students.filter(s => [s.name, s.email, s.course].some(v => String(v || '').toLowerCase().includes(q))) : this.students;
  }
  student: Student = this.emptyStudent();
  get headers() { return { headers: new HttpHeaders({ Authorization: `Bearer ${this.token}` }) }; }
  ngOnInit() { if (this.token) this.loadStudents(); }
  emptyStudent(): Student { return { name: '', email: '', phone: '', course: '', year: 1, attendance: 0, marks: 0 }; }
  averageAttendance() { return this.students.length ? Math.round(this.students.reduce((a, s) => a + Number(s.attendance || 0), 0) / this.students.length) : 0; }
  averageMarks() { return this.students.length ? Math.round(this.students.reduce((a, s) => a + Number(s.marks || 0), 0) / this.students.length) : 0; }
  submitAuth() {
    const endpoint = this.isRegister ? 'register' : 'login';
    this.http.post<any>(`${this.api}/auth/${endpoint}`, this.auth).subscribe({
      next: r => { this.token = r.token; localStorage.setItem('sms_token', this.token); this.message = 'Welcome! You are signed in.'; this.loadStudents(); },
      error: e => this.message = e.error?.message || 'Unable to sign in. Check your details.'
    });
  }
  loadStudents() {
    this.http.get<Student[]>(`${this.api}/students`, this.headers).subscribe({
      next: d => this.students = d,
      error: e => this.message = e.error?.message || 'Could not load students. Please sign in again.'
    });
  }
  saveStudent() {
    const req = this.editingId ? this.http.put(`${this.api}/students/${this.editingId}`, this.student, this.headers) : this.http.post(`${this.api}/students`, this.student, this.headers);
    req.subscribe({
      next: () => { this.message = this.editingId ? 'Student updated.' : 'Student added.'; this.student = this.emptyStudent(); this.editingId = ''; this.loadStudents(); },
      error: e => this.message = e.error?.message || 'Unable to save student.'
    });
  }
  editStudent(s: Student) { this.student = { ...s }; this.editingId = s._id || ''; window.scrollTo({ top: 0, behavior: 'smooth' }); }
  deleteStudent(s: Student) {
    if (!s._id || !confirm(`Delete ${s.name}?`)) return;
    this.http.delete(`${this.api}/students/${s._id}`, this.headers).subscribe({
      next: () => { this.message = 'Student deleted.'; this.loadStudents(); },
      error: e => this.message = e.error?.message || 'Unable to delete student.'
    });
  }
  logout() { this.token = ''; localStorage.removeItem('sms_token'); this.students = []; this.message = 'You have signed out.'; }
}