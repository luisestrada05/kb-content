/**
 * Cliente mínimo de la API REST de Jira (v2), sin dependencias. Lo usan los
 * scripts que cruzan Jira con la KB (kb-pendientes, kb-uso).
 *
 * Con JIRA_EMAIL usa autenticación básica (Jira Cloud: correo + API token);
 * sin él, Bearer (token personal de Jira Server / Data Center).
 */
export function jiraClient({ url, token, email }) {
  const base = url.replace(/\/+$/, '')
  const headers = {
    Accept: 'application/json',
    Authorization: email
      ? `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`
      : `Bearer ${token}`,
  }

  async function get(path) {
    const res = await fetch(`${base}${path}`, { headers })
    if (!res.ok) {
      const err = new Error(`${res.status} ${res.statusText} en ${path}`)
      err.status = res.status
      throw err
    }
    return res.json()
  }

  /** Jira Cloud usa /search/jql (con nextPageToken); Server / Data Center, /search (con startAt). */
  async function searchIssues(jql) {
    const q = encodeURIComponent(jql)
    const keys = []
    try {
      let token = ''
      do {
        const page = await get(
          `/rest/api/2/search/jql?jql=${q}&fields=summary&maxResults=100${token ? `&nextPageToken=${encodeURIComponent(token)}` : ''}`
        )
        for (const i of page.issues ?? []) keys.push({ key: i.key, summary: i.fields?.summary ?? '' })
        token = page.nextPageToken ?? ''
      } while (token)
      return keys
    } catch (e) {
      if (e.status !== 404 && e.status !== 405) throw e
    }
    for (let startAt = 0; ; startAt += 100) {
      const page = await get(`/rest/api/2/search?jql=${q}&fields=summary&maxResults=100&startAt=${startAt}`)
      for (const i of page.issues ?? []) keys.push({ key: i.key, summary: i.fields?.summary ?? '' })
      if (startAt + 100 >= (page.total ?? 0)) return keys
    }
  }

  async function comments(key) {
    const all = []
    for (let startAt = 0; ; startAt += 100) {
      const page = await get(`/rest/api/2/issue/${key}/comment?maxResults=100&startAt=${startAt}`)
      all.push(...(page.comments ?? []))
      if (startAt + 100 >= (page.total ?? 0)) return all
    }
  }

  /** Texto de un comentario: en la API v2 es un string (wiki); por si acaso, aplana ADF. */
  function text(body) {
    if (typeof body === 'string') return body
    const out = []
    const walk = (n) => {
      if (!n) return
      if (n.text) out.push(n.text)
      for (const c of n.content ?? []) walk(c)
      if (n.type === 'paragraph' || n.type === 'heading') out.push('\n')
    }
    walk(body)
    return out.join('')
  }

  return { base, get, searchIssues, comments, text }
}
