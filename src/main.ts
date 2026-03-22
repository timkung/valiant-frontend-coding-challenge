import { defineCustomElement } from 'vue'
import '@/document.css'
import App from '@/App.vue'
import styles from '@/style.css?inline'

import { installVueQuery } from '@/plugins/vueQuery'

const AppWithStyles = Object.assign(App, { styles: [styles] })
const ValiantAppElement = defineCustomElement(AppWithStyles, {
  configureApp (app) {
    installVueQuery(app)
  },
})

if (!customElements.get('valiant-app')) {
  customElements.define('valiant-app', ValiantAppElement)
}
