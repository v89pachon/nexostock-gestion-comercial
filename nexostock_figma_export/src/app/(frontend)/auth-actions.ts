'use server'

import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

export type MerchantSession = {
  id: string
  name: string
  businessName: string
  email: string
}

export type AuthResult =
  | { ok: true; user: MerchantSession }
  | { ok: false; error: string; fields?: Record<string, string> }

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function text(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function toSession(user: {
  id: string | number
  email?: string
  name?: string
  businessName?: string
}): MerchantSession {
  return {
    id: String(user.id),
    name: user.name || 'Comerciante',
    businessName: user.businessName || 'Mi negocio',
    email: user.email || '',
  }
}

export async function loginMerchant(input: {
  email: string
  password: string
}): Promise<AuthResult> {
  const email = text(input.email, 180).toLowerCase()
  const password = typeof input.password === 'string' ? input.password : ''

  if (!emailPattern.test(email) || !password) {
    return { ok: false, error: 'Completa un correo válido y tu contraseña.' }
  }

  try {
    const user = await appAuth.login(email, password)
    return { ok: true, user: toSession(user) }
  } catch {
    return { ok: false, error: 'El correo o la contraseña no son correctos.' }
  }
}

export async function registerMerchant(input: {
  name: string
  businessName: string
  phone: string
  email: string
  password: string
  confirmPassword: string
}): Promise<AuthResult> {
  const name = text(input.name, 100)
  const businessName = text(input.businessName, 120)
  const phone = text(input.phone, 30)
  const email = text(input.email, 180).toLowerCase()
  const password = typeof input.password === 'string' ? input.password : ''
  const confirmPassword = typeof input.confirmPassword === 'string' ? input.confirmPassword : ''
  const fields: Record<string, string> = {}

  if (name.length < 2) fields.name = 'Escribe el nombre del responsable.'
  if (businessName.length < 2) fields.businessName = 'Escribe el nombre del negocio.'
  if (!emailPattern.test(email)) fields.email = 'Escribe un correo válido.'
  if (password.length < 8) fields.password = 'Usa al menos 8 caracteres.'
  if (password !== confirmPassword) fields.confirmPassword = 'Las contraseñas no coinciden.'

  if (Object.keys(fields).length) {
    return { ok: false, error: 'Revisa los campos indicados.', fields }
  }

  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'users',
      data: {
        name,
        businessName,
        phone,
        email,
        password,
      },
      overrideAccess: false,
    })
    const user = await appAuth.login(email, password)
    return { ok: true, user: toSession(user) }
  } catch (error) {
    const message = error instanceof Error ? error.message.toLowerCase() : ''
    if (message.includes('email') || message.includes('unique')) {
      return {
        ok: false,
        error: 'Ya existe una cuenta con este correo.',
        fields: { email: 'Usa otro correo o inicia sesión.' },
      }
    }
    return {
      ok: false,
      error: 'No fue posible crear la cuenta. Inténtalo nuevamente.',
    }
  }
}

export async function logoutMerchant(): Promise<{ ok: true }> {
  await appAuth.logout()
  return { ok: true }
}
