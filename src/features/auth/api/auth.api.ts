import {
  httpClient,
  type StoredAdminProfile,
} from "@/shared/api/http-client"

export interface AdminAuthResponse {
  tokenType: string
  accessToken: string
  expiresIn: number
  refreshToken: string
  admin: StoredAdminProfile
}

export async function adminLogin(
  email: string,
  password: string
): Promise<AdminAuthResponse> {
  const response = await httpClient.post<AdminAuthResponse>("/admin/auth/login", {
    email: email.trim(),
    password,
  })
  return response.data
}

export async function adminGetMe(): Promise<StoredAdminProfile> {
  const response = await httpClient.get<StoredAdminProfile>("/admin/auth/me")
  return response.data
}

export async function adminLogout(refreshToken?: string | null): Promise<void> {
  await httpClient.post("/admin/auth/logout", refreshToken ? { refreshToken } : {})
}
