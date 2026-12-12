import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { DatosUsuario, Usuario } from './usuario';

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private http = inject(HttpClient);
  private url = 'http://127.0.0.1:3000/usuarios';

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.url).pipe(catchError(this.manejarError));
  }

  crear(datos: DatosUsuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.url, datos).pipe(catchError(this.manejarError));
  }

  actualizar(id: number, datos: DatosUsuario): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.url}/${id}`, datos).pipe(catchError(this.manejarError));
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(catchError(this.manejarError));
  }

  private manejarError(error: HttpErrorResponse): Observable<never> {
    const mensaje = error.status === 0 ? 'No se pudo conectar con el servidor de usuarios.'
      : error.status === 404 ? 'El registro ya no existe. Actualiza la lista.'
      : 'No se pudo completar la operación. Vuelve a intentarlo.';
    return throwError(() => new Error(mensaje));
  }
}
