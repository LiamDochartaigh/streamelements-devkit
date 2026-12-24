import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import Widget from '@/views/CustomWidgetEditor.vue'
import WidgetPreview from '@/views/CustomWidget.vue'
import { widgets } from '@/widget-registry'

// Both pages need a widget, so a link to one that was renamed or removed goes back to the list.
const needsWidget = (to: RouteLocationNormalized) => widgets.some(({ name }) => name === to.query.name) || { name: 'home' }

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/widget',
      name: 'widget',
      component: Widget,
      beforeEnter: needsWidget
    },
    {
      path: '/preview-widget',
      name: 'preview-widget',
      component: WidgetPreview,
      beforeEnter: needsWidget
    }
  ]
})

export default router
