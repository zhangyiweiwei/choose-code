<template>
  <div class="page-container">
    <!-- 顶部搜索栏 -->
    <n-card :bordered="false" class="header-card">
      <div class="header-content">
        <div class="title-section">
          <n-icon size="28" color="#18a058"><TrendingUp /></n-icon>
          <h2>及刻复盘 (Naive UI版)</h2>
        </div>

        <div class="action-section">
          <n-input-group>
            <n-input
              v-model:value="searchVal"
              placeholder="输入股票代码 (如 600519)"
              style="width: 250px"
              @keyup.enter="handleAdd"
            />
            <n-button type="primary" @click="handleAdd">
              <template #icon
                ><n-icon><Search /></n-icon
              ></template>
              添加观测
            </n-button>
          </n-input-group>
        </div>
      </div>
    </n-card>

    <!-- 表格区域 -->
    <n-card title="近5日资金流向监控" style="margin-top: 16px">
      <template #header-extra>
        <n-tag type="warning" round>
          今日冠军: {{ tableData.find((i) => i.today === maxValuesMap.today)?.name }}
        </n-tag>
      </template>

      <n-data-table
        :columns="columns"
        :data="tableData"
        :pagination="{ pageSize: 10 }"
        :single-line="false"
        striped
      />
    </n-card>

    <div class="footer-note">注：🏆 图标代表该个股在该交易日的涨幅为当前列表中最高。</div>
  </div>
</template>

<script setup>
import { ref, computed, h, onMounted } from 'vue'
import {
  NCard,
  NDataTable,
  NInput,
  NButton,
  NInputGroup,
  NTag,
  NIcon,
  NTooltip,
  useMessage,
} from 'naive-ui'
import { Search, Trophy, TrendingUp } from '@vicons/ionicons5'
import { getStockDetail } from '../api/index'

// --- 1. 模拟数据 ---
const initialData = [
  {
    key: 1,
    code: '600519',
    name: '贵州茅台',
    category: '白酒',
    day1: 1.2,
    day2: -0.5,
    day3: 0.8,
    day4: -1.2,
    today: 2.5,
    price: 1750.0,
  },
  {
    key: 2,
    code: '300750',
    name: '宁德时代',
    category: '新能源',
    day1: -2.1,
    day2: 3.5,
    day3: 1.2,
    day4: 4.1,
    today: -0.8,
    price: 180.5,
  },
  {
    key: 3,
    code: '000858',
    name: '五粮液',
    category: '白酒',
    day1: 0.9,
    day2: -1.1,
    day3: 0.5,
    day4: -0.8,
    today: 1.9,
    price: 140.2,
  },
  {
    key: 4,
    code: '601127',
    name: '赛力斯',
    category: '新能源',
    day1: 5.2,
    day2: 4.8,
    day3: -2.5,
    day4: 8.5,
    today: 9.8,
    price: 95.6,
  },
  {
    key: 5,
    code: '601318',
    name: '中国平安',
    category: '金融',
    day1: 0.2,
    day2: 0.1,
    day3: 0.3,
    day4: -0.2,
    today: 0.5,
    price: 42.3,
  },
]

const tableData = ref([...initialData])
const searchVal = ref('')

// 【关键修复】现在这里可以正常使用了，因为外层 App.vue 有 Provider
const message = useMessage()

const dateKeys = [
  { key: 'day1', title: '12-09 (一)' },
  { key: 'day2', title: '12-10 (二)' },
  { key: 'day3', title: '12-11 (三)' },
  { key: 'day4', title: '12-12 (四)' },
  { key: 'today', title: '12-13 (今日)' },
]
onMounted(async () => {
  let res = await getStockDetail()
  console.log('获取股票真实数据', res)
})

// --- 2. 核心计算逻辑 ---
const maxValuesMap = computed(() => {
  const map = {}
  dateKeys.forEach((d) => {
    map[d.key] = Math.max(...tableData.value.map((item) => item[d.key]))
  })
  return map
})

// --- 3. 渲染函数 ---
const renderChangeCell = (row, key) => {
  const value = row[key]
  const isMax = value === maxValuesMap.value[key]
  const color = value > 0 ? '#d03050' : value < 0 ? '#18a058' : '#999'
  const prefix = value > 0 ? '+' : ''

  const content = [
    h('span', { style: { color, fontWeight: 'bold', marginRight: '4px' } }, `${prefix}${value}%`),
  ]

  if (isMax) {
    content.push(
      h(
        NTooltip,
        { trigger: 'hover' },
        {
          trigger: () =>
            h(
              NIcon,
              { color: '#f0a020', size: 18, style: { verticalAlign: 'text-bottom' } },
              { default: () => h(Trophy) },
            ),
          default: () => '该日涨幅榜首 🏆',
        },
      ),
    )
  }
  return h(
    'div',
    { style: { display: 'flex', alignItems: 'center', justifyContent: 'center' } },
    content,
  )
}

// --- 4. 表格列配置 ---
const createColumns = () => {
  return [
    { title: '代码', key: 'code', width: 100, fixed: 'left' },
    {
      title: '名称',
      key: 'name',
      width: 120,
      fixed: 'left',
      render(row) {
        return h('b', { style: { color: '#2080f0' } }, row.name)
      },
    },
    {
      title: '板块',
      key: 'category',
      width: 100,
      filterMultiple: true,
      filterOptions: [
        { label: '白酒', value: '白酒' },
        { label: '新能源', value: '新能源' },
        { label: '金融', value: '金融' },
        { label: '科技', value: '科技' },
      ],
      filter: (value, row) => row.category === value,
      render(row) {
        return h(
          NTag,
          { type: 'info', size: 'small', bordered: false },
          { default: () => row.category },
        )
      },
    },
    { title: '当前价', key: 'price', width: 100, sorter: (row1, row2) => row1.price - row2.price },
    ...dateKeys.map((d) => ({
      title: d.title,
      key: d.key,
      width: 140,
      align: 'center',
      sorter: (row1, row2) => row1[d.key] - row2[d.key],
      render(row) {
        return renderChangeCell(row, d.key)
      },
    })),
  ]
}
const columns = createColumns()

// --- 5. 交互逻辑 ---
const handleAdd = () => {
  if (!searchVal.value) {
    message.warning('请输入股票代码') // 使用 message 提示
    return
  }

  message.success(`成功添加股票: ${searchVal.value}`) // 使用 message 提示

  tableData.value.unshift({
    key: Date.now(),
    code: searchVal.value,
    name: '模拟新股',
    category: '科技',
    day1: Number((Math.random() * 6 - 3).toFixed(2)),
    day2: Number((Math.random() * 6 - 3).toFixed(2)),
    day3: Number((Math.random() * 6 - 3).toFixed(2)),
    day4: Number((Math.random() * 6 - 3).toFixed(2)),
    today: Number((Math.random() * 10 - 2).toFixed(2)),
    price: Number((Math.random() * 100 + 10).toFixed(2)),
  })
  searchVal.value = ''
}
</script>

<style scoped>
.page-container {
  padding: 24px;
  max-width: 1280px;
  margin: 0 auto;
}
.header-card {
  background: #fff;
  border-radius: 8px;
}
.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.title-section {
  display: flex;
  align-items: center;
  gap: 12px;
}
.title-section h2 {
  margin: 0;
  color: #333;
}
.footer-note {
  margin-top: 16px;
  text-align: right;
  color: #999;
  font-size: 12px;
}
</style>
