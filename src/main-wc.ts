import { defineCustomElement } from 'vue'
import App from '@/App.vue'
import styles from '@/style.css?inline'

const AppWithStyles = Object.assign(App, { styles: [styles] })
const ValiantAppElement = defineCustomElement(AppWithStyles)

export function registerValiantApp (tagName: string = 'valiant-app') {
  if (!customElements.get(tagName)) {
    customElements.define(tagName, ValiantAppElement)
  }
}

registerValiantApp()
