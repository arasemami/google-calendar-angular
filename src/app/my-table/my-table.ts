import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { PersonDialogComponent } from '../person-dialog/person-dialog';
import { MatChipsModule } from '@angular/material/chips';

 
@Component({
  selector: 'app-my-table',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PersonDialogComponent, MatChipsModule],
  templateUrl: './my-table.html',
  styleUrls: ['./my-table.scss'],
})
export class MyTable {
  people: Person[] = [];

  currentPage = 1;
  pageSize = 10;
  totalPages = 0;

  sortColumn: keyof Person | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  filters: { [key in keyof Person]?: string } = {};

  dialogVisible = false;
  dialogData: Person | null = null;
  editingIndex: number | null = null;

  private filterTimeout: any;

  constructor() {
    this.people = this.generatePeople(50);
    this.totalPages = Math.ceil(this.people.length / this.pageSize);
  }

  generatePeople(count: number): Person[] {
    const firstNames = ['علی', 'زهرا', 'محمد', 'فاطمه', 'حسین', 'مریم', 'رضا', 'سارا', 'مهدی', 'نرگس'];
    const lastNames = ['محمدی', 'حسینی', 'کریمی', 'نجفی', 'رضایی', 'کاظمی', 'صادقی', 'موسوی', 'کمالی', 'عباسی'];

    const people: Person[] = [];
    for (let i = 0; i < count; i++) {
      people.push({
        firstName: firstNames[i % firstNames.length],
        lastName: lastNames[i % lastNames.length],
        age: 20 + (i % 30),
        sex: (i % 2) as 0 | 1,
        status: (i % 2) as 0 | 1,
      });
    }
    return people;
  }

  sexLabel(sex: 0 | 1): string {
    return sex === 0 ? 'مرد' : 'زن';
  }

  statusLabel(status: 0 | 1): string {
    return status === 0 ? 'غیرفعال' : 'فعال';
  }

  get filteredPeople(): Person[] {
    return this.people.filter((p) => {
      const sexFilter = this.filters.sex?.toLowerCase();
      const statusFilter = this.filters.status?.toLowerCase();

      return (
        (this.filters.firstName ? p.firstName.toLowerCase().includes(this.filters.firstName.toLowerCase()) : true) &&
        (this.filters.lastName ? p.lastName.toLowerCase().includes(this.filters.lastName.toLowerCase()) : true) &&
        (this.filters.age ? p.age.toString().includes(this.filters.age) : true) &&
        (sexFilter
          ? (sexFilter === 'مرد' && p.sex === 0) || (sexFilter === 'زن' && p.sex === 1)
          : true) &&
        (statusFilter
          ? (statusFilter === 'فعال' && p.status === 1) || (statusFilter === 'غیرفعال' && p.status === 0)
          : true)
      );
    });
  }

  get pagedPeople(): Person[] {
    let data = [...this.filteredPeople];

    if (this.sortColumn) {
      data.sort((a, b) => {
        const valA = a[this.sortColumn as keyof Person];
        const valB = b[this.sortColumn as keyof Person];
        let comparison = 0;

        if (typeof valA === 'string' && typeof valB === 'string') {
          comparison = valA.localeCompare(valB);
        } else if (typeof valA === 'number' && typeof valB === 'number') {
          comparison = valA - valB;
        } else {
          comparison = String(valA).localeCompare(String(valB));
        }

        return this.sortDirection === 'asc' ? comparison : -comparison;
      });
    }

    this.totalPages = Math.ceil(data.length / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;

    const start = (this.currentPage - 1) * this.pageSize;
    return data.slice(start, start + this.pageSize);
  }

  changeSort(column: keyof Person) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.currentPage = 1;
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
  }

  onFilterChange(column: keyof Person, value: string) {
    clearTimeout(this.filterTimeout);
    this.filterTimeout = setTimeout(() => {
      if (value) {
        this.filters[column] = value;
      } else {
        delete this.filters[column];
      }
      this.currentPage = 1;
    }, 300);
  }

  get queryParams(): string {
    const params = new URLSearchParams();
    for (const key in this.filters) {
      if (this.filters[key as keyof Person]) {
        params.set(key, this.filters[key as keyof Person]!);
      }
    }
    return params.toString();
  }

  openAddDialog() {
    this.dialogData = null;
    this.editingIndex = null;
    this.dialogVisible = true;
  }

  openEditDialog(index: number) {
    this.dialogData = { ...this.people[index] };
    this.editingIndex = index;
    this.dialogVisible = true;
  }

  onDialogSaved(person: Person) {
    if (this.editingIndex !== null) {
      this.people[this.editingIndex] = person;
    } else {
      this.people.push(person);
    }
    this.dialogVisible = false;
    this.editingIndex = null;
    this.dialogData = null;
    this.totalPages = Math.ceil(this.people.length / this.pageSize);
  }

  onDialogCancelled() {
    this.dialogVisible = false;
    this.dialogData = null;
    this.editingIndex = null;
  }

  delete(index: number) {
    if (confirm('آیا مطمئن هستید که می‌خواهید این مورد را حذف کنید؟')) {
      this.people.splice(index, 1);
      this.totalPages = Math.ceil(this.people.length / this.pageSize);
      if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;
    }
  }
}
