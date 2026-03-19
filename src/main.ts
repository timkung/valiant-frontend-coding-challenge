import { defineCustomElement } from 'vue'
import App from '@/App.vue'
import styles from '@/style.css?inline'

const AppWithStyles = Object.assign(App, { styles: [styles] })
const ValiantAppElement = defineCustomElement(AppWithStyles)

if (!customElements.get('valiant-app')) {
  customElements.define('valiant-app', ValiantAppElement)
}
