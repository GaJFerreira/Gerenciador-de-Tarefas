import type { User } from 'firebase/auth'

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1')
  .replace(/\/$/, '')

export interface ApiProfile {
  uid: string
  email: string | null
}

export async function getApiProfile(user: User): Promise<ApiProfile> {
  const idToken = await user.getIdToken()
  const response = await fetch(`${apiBaseUrl}/me`, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  })

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? 'A API recusou o token. Confira o Project ID e a credencial do servidor.'
        : `A API respondeu com o status ${response.status}.`,
    )
  }

  return response.json() as Promise<ApiProfile>
}
