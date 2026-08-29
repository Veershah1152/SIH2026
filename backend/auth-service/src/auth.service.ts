import { Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common'
import { SupabaseService } from './supabase.service'

@Injectable()
export class AuthService {
  constructor(private readonly supabase: SupabaseService) {}
  private assertConfigured() { if (!this.supabase.configured) throw new ServiceUnavailableException({ code: 'SUPABASE_NOT_CONFIGURED', message: 'Supabase credentials are not configured' }) }
  register(dto: { email: string; name: string; password: string; role: string }) {
    this.assertConfigured()
    return this.supabase.client.auth.admin.createUser({ email: dto.email, password: dto.password, email_confirm: true, user_metadata: { full_name: dto.name, role: dto.role } })
  }
  async login(dto: { email: string; password: string }) { this.assertConfigured(); const { data, error } = await this.supabase.client.auth.signInWithPassword(dto); if (error) throw new UnauthorizedException({ code: 'INVALID_CREDENTIALS', message: error.message }); return data }
  async refresh(token: string) { this.assertConfigured(); const { data, error } = await this.supabase.client.auth.refreshSession({ refresh_token: token }); if (error) throw new UnauthorizedException({ code: 'INVALID_REFRESH_TOKEN', message: error.message }); return data }
}
