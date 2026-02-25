import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { InternshipService } from '../../services/internship.service';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent {
  loading = false;
  errorMsg = '';

  filter: 'All' | 'Applied' | 'Interview' | 'Rejected' | 'Selected' = 'All';
  editingId: string | null = null;
  internships: any[] = [];

  form: any;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private api: InternshipService
  ) {
    this.form = this.fb.group({
      company: ['', Validators.required],
      role: ['', Validators.required],
      status: ['Applied', Validators.required],
      deadline: [''],
      notes: [''],
    });

    this.load();
  }
  startEdit(item: any) {
  this.editingId = item._id;

  this.form.patchValue({
    company: item.company || '',
    role: item.role || '',
    status: item.status || 'Applied',
    deadline: item.deadline ? this.toDateInput(item.deadline) : '',
    notes: item.notes || '',
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

cancelEdit() {
  this.editingId = null;
  this.form.reset({ status: 'Applied', deadline: '', notes: '' });
}

saveEdit() {
  if (!this.editingId) return;

  this.errorMsg = '';
  if (this.form.invalid) {
    this.errorMsg = 'Company and Role are required.';
    return;
  }

  this.api.update(this.editingId, this.form.value).subscribe({
    next: () => {
      this.editingId = null;
      this.form.reset({ status: 'Applied', deadline: '', notes: '' });
      this.load();
    },
    error: () => (this.errorMsg = 'Failed to update internship.'),
  });
}

// converts ISO date to yyyy-mm-dd for <input type="date">
toDateInput(value: any) {
  const d = new Date(value);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }

  load() {
    this.loading = true;
    this.api.getAll().subscribe({
      next: (list) => {
        this.internships = list || [];
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load internships.';
        this.loading = false;
      },
    });
  }

  add()  {
  // ✅ if editing, save edit instead of adding new
  if (this.editingId) {
    this.saveEdit();
    return;
  }

  this.errorMsg = '';
  if (this.form.invalid) {
    this.errorMsg = 'Company and Role are required.';
    return;
  }

  this.api.create(this.form.value).subscribe({
    next: () => {
      this.form.reset({ status: 'Applied', deadline: '', notes: '' });
      this.load();
    },
    error: () => (this.errorMsg = 'Failed to add internship.'),
  });
  
  }

  setStatus(item: any, status: string) {
    this.api.update(item._id, { status }).subscribe({
      next: (updated) => {
        item.status = updated.status;
      },
      error: () => (this.errorMsg = 'Failed to update status.'),
    });
  }

  remove(item: any) {
    this.api.delete(item._id).subscribe({
      next: () => {
        this.internships = this.internships.filter((x) => x._id !== item._id);
      },
      error: () => (this.errorMsg = 'Failed to delete.'),
    });
  }

  get filteredList() {
    if (this.filter === 'All') return this.internships;
    return this.internships.filter((x) => x.status === this.filter);
  }

  // stats
  count(status: string) {
    return this.internships.filter((x) => x.status === status).length;
  }
}