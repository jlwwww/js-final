import { createRoot } from 'react-dom/client';
import { useState, useEffect, type FormEvent } from 'react';
import '@fontsource-variable/inter/index.css';
import '../../compartido/estilos.css';
import './portal.css';
import { alumno } from '../../compartido/tienda';
import { listar, obtenerDetalle, type Detalle, type Repositorio } from './github';

function Icono({ nombre }: { nombre: string }) {
  return <svg aria-hidden="true"><use href={'/iconos.svg#' + nombre} /></svg>;
}

function mensaje(error: unknown) {
  return error instanceof Error && !(error instanceof TypeError)
    ? error.message : 'No se pudo conectar con GitHub. Revisa tu conexión.';
}

function Ficha({ usuario, repo }: { usuario: string; repo: string }) {
  const [datos, setDatos] = useState<Detalle | null>(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const control = new AbortController();
    obtenerDetalle(usuario, repo, control.signal)
      .then(info => { if (!control.signal.aborted) setDatos(info); })
      .catch(e => { if (!control.signal.aborted) setError(mensaje(e)); });
    return () => control.abort();
  }, [usuario, repo, intento]);

  if (error) return <div className="mensaje" role="alert">{error}
    <button onClick={() => { setError(''); setIntento(intento + 1); }}>Reintentar</button>
  </div>;
  if (!datos) return <div className="mensaje" role="status">Cargando detalles…</div>;

  const fecha = new Date(datos.updated_at).toLocaleDateString('es-PE', { dateStyle: 'long' });
  return <div className="ficha">
    <span className="etiqueta">Detalle del repositorio</span>
    <h3>{datos.full_name}</h3>
    <p>{datos.description || 'Sin descripción pública.'}</p>
    <dl>
      <div><dt><Icono nombre="star" /> Estrellas</dt><dd>{datos.stargazers_count.toLocaleString('es-PE')}</dd></div>
      <div><dt><Icono nombre="fork" /> Forks</dt><dd>{datos.forks_count.toLocaleString('es-PE')}</dd></div>
      <div><dt><Icono nombre="clock" /> Última actualización</dt><dd><time dateTime={datos.updated_at}>{fecha}</time></dd></div>
    </dl>
    <a href={datos.html_url} target="_blank" rel="noreferrer" className="boton">Ver en GitHub <Icono nombre="link" /></a>
  </div>;
}

function Resultados({ usuario, pagina, cambiar }: {
  usuario: string; pagina: number; cambiar: (pagina: number) => void;
}) {
  const [repos, setRepos] = useState<Repositorio[]>([]);
  const [hayMas, setHayMas] = useState(false);
  const [seleccion, setSeleccion] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const control = new AbortController();
    listar(usuario, pagina, control.signal)
      .then(({ lista, hayMas }) => {
        if (control.signal.aborted) return;
        setRepos(lista);
        setHayMas(hayMas);
        setSeleccion(lista[0]?.name ?? '');
      })
      .catch(e => { if (!control.signal.aborted) setError(mensaje(e)); })
      .finally(() => { if (!control.signal.aborted) setCargando(false); });
    return () => control.abort();
  }, [usuario, pagina]);

  if (cargando) return <div className="mensaje" role="status">Cargando repositorios de {usuario}…</div>;
  if (error) return <div className="mensaje" role="alert">{error}
    <button onClick={() => cambiar(pagina)}>Reintentar</button>
  </div>;
  if (!repos.length) return <div className="mensaje" role="status">{usuario} no tiene repositorios públicos.</div>;

  return <div className="resultados">
    <div className="lista">
      <h3>Repositorios de <strong>{usuario}</strong></h3>
      {repos.map(repo => <button key={repo.id} aria-pressed={seleccion === repo.name}
        className="repo" onClick={() => setSeleccion(repo.name)}>
        <Icono nombre="book" /><span>{repo.name}</span>
        <small>{repo.language}</small><Icono nombre="next" />
      </button>)}
      {(hayMas || pagina > 1) && <div className="pie">
        Página {pagina}
        <div className="paginas">
          <button aria-label="Anterior" disabled={pagina === 1} onClick={() => cambiar(pagina - 1)}><Icono nombre="prev" /></button>
          <button aria-label="Siguiente" disabled={!hayMas} onClick={() => cambiar(pagina + 1)}><Icono nombre="next" /></button>
        </div>
      </div>}
    </div>
    <aside aria-live="polite">
      <Ficha key={seleccion} usuario={usuario} repo={seleccion} />
    </aside>
  </div>;
}

function Portal() {
  const [texto, setTexto] = useState<string>(alumno.github);
  const [consulta, setConsulta] = useState({ usuario: String(alumno.github), pagina: 1, intento: 0 });

  function buscar(evento: FormEvent) {
    evento.preventDefault();
    if (texto.trim()) setConsulta({ usuario: texto.trim(), pagina: 1, intento: consulta.intento + 1 });
  }

  return <>
    <header>
      <div className="wrap top">
        <div className="marca"><img src="/voltio.svg" width="36" height="36" alt=""/>Voltio</div>
        <nav aria-label="Principal">
          <a href="http://localhost:4200/"><svg aria-hidden="true"><use href="/iconos.svg#users"/></svg> Usuarios</a>
          <a aria-current="page" href="/"><svg aria-hidden="true"><use href="/iconos.svg#code"/></svg> Repositorios</a>
        </nav>
        <div className="perfil">
          <span className="avatar tono0" aria-hidden="true">SL</span>
          <div>{alumno.nombre}<small>{alumno.matricula}</small></div>
        </div>
      </div>
    </header>
    <main className="wrap">
      <section className="hero">
        <div>
          <span className="etiqueta">Transparencia técnica</span>
          <h1>Repositorios de GitHub</h1>
          <p>Explora el código público y la actividad de cada repositorio.</p>
        </div>
        <img src="/codigo.svg" alt=""/>
      </section>
      <section className="tarjeta">
        <form className="barra" onSubmit={buscar}>
          <h2>Explorar repositorios</h2>
          <label className="campo">
            <Icono nombre="search" />
            <input aria-label="Usuario de GitHub" placeholder="Usuario de GitHub" type="search"
              value={texto} onChange={e => setTexto(e.target.value)} required />
          </label>
          <button type="submit" disabled={!texto.trim()} className="primario">Buscar</button>
        </form>
        <Resultados key={consulta.intento} usuario={consulta.usuario} pagina={consulta.pagina}
          cambiar={pagina => setConsulta({ ...consulta, pagina, intento: consulta.intento + 1 })} />
      </section>
    </main>
  </>;
}

createRoot(document.getElementById('root')!).render(<Portal />);
