export interface Repositorio {
  id: number;
  name: string;
  language: string | null;
}

export interface Detalle extends Repositorio {
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
}

async function consultar(ruta: string, signal: AbortSignal, noExiste: string) {
  const respuesta = await fetch('https://api.github.com' + ruta, { signal });
  if (respuesta.status === 404) throw new Error(noExiste);
  if (respuesta.status === 403 || respuesta.status === 429) {
    const reinicio = Number(respuesta.headers.get('X-RateLimit-Reset')) * 1000;
    const hora = new Date(reinicio).toLocaleTimeString('es-PE');
    throw new Error('GitHub limitó las consultas. ' +
      (reinicio > Date.now() ? 'Vuelve a intentarlo a las ' + hora + '.' : 'Inténtalo en unos minutos.'));
  }
  if (!respuesta.ok) throw new Error('GitHub no pudo responder. Inténtalo de nuevo.');
  return respuesta;
}

export async function listar(usuario: string, pagina: number, signal: AbortSignal) {
  const ruta = `/users/${encodeURIComponent(usuario)}/repos?per_page=8&page=${pagina}&sort=updated`;
  const respuesta = await consultar(ruta, signal, 'No existe ese usuario de GitHub.');
  const lista: Repositorio[] = await respuesta.json();
  const hayMas = respuesta.headers.get('Link')?.includes('rel="next"') ?? false;
  return { lista, hayMas };
}

export async function obtenerDetalle(usuario: string, repo: string, signal: AbortSignal): Promise<Detalle> {
  const ruta = `/repos/${encodeURIComponent(usuario)}/${encodeURIComponent(repo)}`;
  const respuesta = await consultar(ruta, signal, 'Este repositorio ya no está disponible.');
  return respuesta.json();
}
