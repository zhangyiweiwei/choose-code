import axios from 'axios'
import { createDiscreteApi } from 'naive-ui'

// --- 1. 解决 Naive UI 在 JS 文件中无法使用 Message 的问题 ---
// createDiscreteApi 可以让你在非组件环境下（如这里的 JS 文件）使用 message, notification 等
const { message } = createDiscreteApi(['message'])

// --- 2. 创建 axios 实例 ---
const service = axios.create({
  // 从环境变量获取 Base URL (在 vite.config.js 或 .env 文件中配置)
  // 如果没有配置，默认为空，即当前域名
  baseURL: '',
  timeout: 10000, // 请求超时时间：10秒
})

// --- 3. 请求拦截器 (Request Interceptor) ---
service.interceptors.request.use(
  (config) => {
    // 在发送请求之前做些什么

    // 示例：从 localStorage 获取 token
    // const token = localStorage.getItem('token')
    // if (token) {
    //   // 让每个请求携带 token
    //   // ['Authorization'] 是自定义头部 key，请根据后端需求修改
    //   config.headers['Authorization'] = `Bearer ${token}`
    // }

    return config
  },
  (error) => {
    // 处理请求错误
    console.error('Request Error:', error)
    return Promise.reject(error)
  },
)

// --- 4. 响应拦截器 (Response Interceptor) ---
service.interceptors.response.use(
  (response) => {
    // 2xx 范围内的状态码都会触发该函数

    const res = response.data

    // 假设后端返回结构为 { code: 200, data: {...}, msg: 'success' }
    // 注意：这里的 code 逻辑需要根据你实际后端的约定修改
    return res
  },
  (error) => {
    // 超出 2xx 范围的状态码都会触发该函数
    console.error('Response Error:', error)

    let msg = '网络请求异常'
    if (error.response) {
      const status = error.response.status
      switch (status) {
        case 400:
          msg = '请求参数错误'
          break
        case 401:
          msg = '未授权，请登录'
          break
        case 403:
          msg = '拒绝访问'
          break
        case 404:
          msg = '请求地址出错'
          break
        case 408:
          msg = '请求超时'
          break
        case 500:
          msg = '服务器内部错误'
          break
        case 502:
          msg = '网关错误'
          break
        case 503:
          msg = '服务不可用'
          break
        case 504:
          msg = '网关超时'
          break
        default:
          msg = `连接错误 ${status}`
          break
      }
    } else if (error.message.includes('timeout')) {
      msg = '请求超时，请检查网络'
    } else if (error.message.includes('Network Error')) {
      msg = '网络连接失败'
    }

    // 使用 Naive UI 的 Message 弹出错误
    message.error(msg)

    return Promise.reject(error)
  },
)

export default service
