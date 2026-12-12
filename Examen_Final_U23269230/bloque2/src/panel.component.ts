import { Component, computed, inject, OnInit, signal, viewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { alumno } from '../../compartido/tienda';
import { Usuario, DatosUsuario } from './usuario';
import { UsuariosService } from './usuarios.service';

@Component({
  selector: 'app-panel',
  imports: [FormsModule],
  templateUrl: './panel.component.html',
  styleUrl: './panel.component.css',
})
export class PanelComponent implements OnInit {
  readonly alumno = alumno;
  private servicio = inject(UsuariosService);
  private dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');
  usuarios = signal<Usuario[]>([]);
  cargando = signal(false);
  error = signal('');
  buscando = signal('');
  pagina = signal(1);
  readonly porPagina = 5;
  filtrados = computed(() => {
    const texto = this.buscando().trim().toLowerCase();
    return this.usuarios().filter(u =>
      [u.nombre, u.correo, u.matricula].join(' ').toLowerCase().includes(texto));
  });
  inicio = computed(() => (this.pagina() - 1) * this.porPagina);
  visibles = computed(() => this.filtrados().slice(this.inicio(), this.inicio() + this.porPagina));
  paginas = computed(() => Array.from({ length: Math.ceil(this.filtrados().length / this.porPagina) }, (_, i) => i + 1));

  accion: 'Nuevo usuario' | 'Editar usuario' | 'Eliminar usuario' = 'Nuevo usuario';
  seleccionado?: Usuario;
  datos: DatosUsuario = { nombre: '', correo: '' };
  guardando = signal(false);
  errorFormulario = signal('');

  ngOnInit() { this.cargar(); }

  cargar() {
    this.error.set('');
    this.cargando.set(true);
    this.servicio.listar().subscribe({
      next: lista => {
        this.usuarios.set(lista);
        this.pagina.set(1);
        this.cargando.set(false);
      },
      error: (e: Error) => {
        this.error.set(e.message);
        this.cargando.set(false);
      }
    });
  }

  buscar(texto: string) {
    this.buscando.set(texto);
    this.pagina.set(1);
  }

  iniciales(usuario: Usuario) {
    if (usuario.matricula === alumno.matricula) return 'SL';
    return usuario.nombre.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
  }

  abrir(accion: PanelComponent['accion'], usuario?: Usuario) {
    this.accion = accion;
    this.seleccionado = usuario;
    this.datos = { nombre: usuario?.nombre ?? '', correo: usuario?.correo ?? '', matricula: usuario?.matricula };
    this.errorFormulario.set('');
    this.dialogo().nativeElement.showModal();
  }

  enviar() {
    if (this.guardando()) return;
    const actual = this.seleccionado;
    this.guardando.set(true);
    const error = (e: Error) => {
      this.errorFormulario.set(e.message);
      this.guardando.set(false);
    };
    const finalizar = () => {
      this.guardando.set(false);
      this.dialogo().nativeElement.close();
      this.pagina.set(Math.max(1, Math.min(this.pagina(), this.paginas().length)));
    };

    if (actual && this.accion === 'Eliminar usuario') {
      this.servicio.eliminar(actual.id).subscribe({
        next: () => {
          this.usuarios.update(lista => lista.filter(u => u.id !== actual.id));
          finalizar();
        },
        error
      });
      return;
    }

    const datos = { ...this.datos, nombre: this.datos.nombre.trim(), correo: this.datos.correo.trim() };
    if (this.usuarios().some(u => u.id !== actual?.id && u.correo.toLowerCase() === datos.correo.toLowerCase())) {
      error(new Error('El correo ya está registrado.'));
      return;
    }
    const operacion = actual ? this.servicio.actualizar(actual.id, datos) : this.servicio.crear(datos);
    operacion.subscribe({
      next: usuario => {
        this.usuarios.update(lista => actual
          ? lista.map(u => u.id === actual.id ? usuario : u)
          : [usuario, ...lista]);
        if (!actual || !this.filtrados().includes(usuario)) this.buscar('');
        finalizar();
      },
      error
    });
  }
}
