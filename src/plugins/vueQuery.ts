import type { App } from 'vue'
import { VueQueryPlugin } from '@tanstack/vue-query'

import { queryClient } from '@/lib/queryClient'

export function installVueQuery (app: App) {
  app.use(VueQueryPlugin, { queryClient })
}
