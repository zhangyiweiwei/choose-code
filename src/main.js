import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
// import {
//   // create naive ui
//   create,
//   // component
//   NButton,
// } from 'naive-ui'

import App from './App.vue'
import router from './router'
// const naive = create({
//   components: [NButton],
// })

const app = createApp(App)
// app.use(naive)
app.use(createPinia())
app.use(router)

app.mount('#app')
