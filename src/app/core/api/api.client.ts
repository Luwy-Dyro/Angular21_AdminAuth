import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API } from './endpoints';

@Injectable({providedIn: 'root'})

export class ApiClient {

    private http = inject(HttpClient);

    get<T>(path: string, params?: Record<string, string | number | boolean>){
        const httpParams = params 
        ? new HttpParams ({ fromObject: Object.fromEntries( Object.entries(params).map(([key, value]) => [key, String(value)]))})
        : undefined;

        return this.http.get<T>(`$(API.baseURL)${path}`, { params: httpParams });
    }


    post<T>(path: string, body: unknown) {
        return this.http.post<T>(`${API.baseURL}${path}`, body);
    }
    
}