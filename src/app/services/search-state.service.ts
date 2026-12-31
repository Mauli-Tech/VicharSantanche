import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SearchScope } from './database.service';

export interface SearchModalState {
  isOpen: boolean;
  initialScope: SearchScope;
  initialQuery: string;
}

@Injectable({
  providedIn: 'root'
})
export class SearchStateService {
  private stateSubject = new BehaviorSubject<SearchModalState>({
    isOpen: false,
    initialScope: 'all',
    initialQuery: ''
  });

  public readonly state$ = this.stateSubject.asObservable();

  open(initialScope: SearchScope = 'all', initialQuery = ''): void {
    this.stateSubject.next({
      isOpen: true,
      initialScope,
      initialQuery
    });
  }

  close(): void {
    const current = this.stateSubject.value;
    if (current.isOpen) {
      this.stateSubject.next({
        ...current,
        isOpen: false
      });
    }
  }
}
