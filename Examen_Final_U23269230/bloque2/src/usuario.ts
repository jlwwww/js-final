export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  matricula?: string;
}

export type DatosUsuario = Omit<Usuario, 'id'>;
