// Cliente GraphQL de la PWA: consume la API GraphQL de The Wheel (Apollo Server, puerto 4000).
// Arquitectura distinta a REST: un solo endpoint (/graphql) y el cliente pide solo los campos que necesita.
const GQL_URL = import.meta.env.VITE_GRAPHQL_URL || '/graphql';
const TOKEN_KEY = 'tw.gql.token';

export const gqlSession = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};

export async function gql(query, variables = {}) {
  const token = gqlSession.get();
  let res;
  try {
    res = await fetch(GQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ query, variables })
    });
  } catch {
    throw new Error('Sin conexion con el servidor GraphQL (puerto 4000)');
  }
  const body = await res.json().catch(() => ({}));
  if (body.errors && body.errors.length) throw new Error(body.errors.map((e) => e.message).join(' | '));
  if (!res.ok) throw new Error(`GraphQL respondio ${res.status}`);
  return body.data;
}

// Se llama al iniciar sesion: obtiene tambien el token de la API GraphQL con las mismas credenciales.
export async function gqlLogin(email, password) {
  const data = await gql(
    'mutation Autenticar($input: AutenticarInput!) { autenticarUsuario(input: $input) { token } }',
    { input: { email, password } }
  );
  gqlSession.set(data.autenticarUsuario.token);
  return data.autenticarUsuario.token;
}
