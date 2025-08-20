import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@app/shared/utils';

import { filter, delay, map, switchMap } from 'rxjs/operators';
import { Observable, of, from, combineLatest, firstValueFrom } from 'rxjs';
import { Store, select } from '@ngrx/store';

import { User } from '@app/core/interfaces';
import * as fromStore from '@app/core/store';

import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { getFirestore, collection, getDocs, doc, getDoc, Firestore, query, where, limit, updateDoc, documentId, orderBy } from 'firebase/firestore/lite';

const app = initializeApp(environment.firebaseConfig);
const auth = getAuth(app);

const db = getFirestore(app);
export const avatars = [
  './assets/avatars/bitcoin.png',
  './assets/avatars/dogecoin.png',
  './assets/avatars/near.png',
  './assets/avatars/shiba.png',
  './assets/avatars/usdt.png',
  './assets/avatars/solana.png',
  './assets/avatars/tron.png',
  './assets/avatars/cake.png',
];

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(
    private httpClient: HttpClient, 
    private activatedRoute: ActivatedRoute,
    private store: Store<fromStore.AppState>
  ) {}

  async getFirebaseUsers(db: Firestore) {
    const usersCol = collection(db, 'Users');
    const userSnapshot = await getDocs(usersCol);
    const userList = userSnapshot.docs.map(doc => doc.data());
    return userList;
  }

  async getFirebaseUser(db: Firestore, id: string) {
    const usersCol = collection(db, 'Users');
    const q = query(usersCol, where('uid', '==', id));
    const userSnapshot = await getDocs(q);
    const userList = userSnapshot.docs.map(doc => doc.data());
    return userList;
  }

  getParam(param: string): Observable<string> {
    return this.activatedRoute.queryParams.pipe(
      filter(params => params && params[param]),
      map(params => params[param]),
      takeUntilDestroyed(this)
    );
  }

  getUsers(): Observable<Array<User>> {
    let count = 0;
    return from(this.getFirebaseUsers(db)).pipe(
      map(users => users.map(user => ({
        id: user.uid || '',
        name: user.name || 'no-name',
        avatar: user.imageURL || avatars[count++ % avatars.length]
      } as User)))
    );
  }

  getUser(id: string): Observable<User> {
    return from(this.getFirebaseUser(db, id)).pipe(
      map(users => ({
        id: users[0]?.uid || '',
        name: users[0]?.name || 'no-name',
        avatar: users[0]?.avatar || avatars[0]
      }) as User)
    );
  }

  async getUserFromLocalStorage(): Promise<User | null> {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      return JSON.parse(currentUser) as User;
    }
    return null;
  }

  login(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  register(name: string, email: string, password: string) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  logout() {
    return signOut(auth);
  }

  getCurrentUser() {
    return auth.currentUser;
  }
}
