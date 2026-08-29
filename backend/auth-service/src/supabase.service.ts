import { Injectable } from '@nestjs/common'
import { createClient, SupabaseClient } from '@supabase/supabase-js'

@Injectable()
export class SupabaseService {
  readonly client: SupabaseClient

  constructor() {
    const url = process.env.SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !serviceKey) {
      // The API remains able to start for UI-only development. Auth methods reject until configured.
      this.client = createClient('https://placeholder.supabase.co', 'placeholder-key')
      return
    }
    this.client = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } })
  }

  get configured() { return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) }
}
