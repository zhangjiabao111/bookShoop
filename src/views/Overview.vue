<template>
  <div class="overview-page">
    <el-row :gutter="20">
      <el-col :span="6" v-for="stat in stats" :key="stat.label">
        <div class="stat-card" :style="{ background: stat.gradient }">
          <div class="stat-icon">
            <el-icon :size="36"><component :is="stat.icon" /></el-icon>
          </div>
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>年度畅销书趋势</span>
              <el-radio-group v-model="trendType" size="small">
                <el-radio-button label="count">数量</el-radio-button>
                <el-radio-button label="rating">评分</el-radio-button>
                <el-radio-button label="price">价格</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>类别分布</span>
          </template>
          <div ref="categoryChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>TOP10 热门图书</span>
          </template>
          <el-table :data="topBooks" style="width: 100%" max-height="300">
            <el-table-column prop="salesRank" label="排名" width="70" align="center">
              <template #default="scope">
                <el-tag :type="scope.row.salesRank <= 3 ? 'warning' : 'info'" size="small">
                  {{ scope.row.salesRank }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="title" label="书名" min-width="150" show-overflow-tooltip />
            <el-table-column prop="author" label="作者" width="100" />
            <el-table-column prop="rating" label="评分" width="80" align="center">
              <template #default="scope">
                <span class="rating-high">{{ scope.row.rating }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>小说 vs 非小说对比</span>
          </template>
          <div ref="fictionChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts'
import { books, categories } from '@/data/books'
import type { YearStats, CategoryStats } from '@/types/book'

const trendChartRef = ref<HTMLElement>()
const categoryChartRef = ref<HTMLElement>()
const fictionChartRef = ref<HTMLElement>()
const trendType = ref('count')

let trendChart: echarts.ECharts | null = null
let categoryChart: echarts.ECharts | null = null
let fictionChart: echarts.ECharts | null = null

const stats = computed(() => [
  {
    label: '总图书数',
    value: books.length,
    icon: 'Reading',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    label: '平均评分',
    value: (books.reduce((sum, b) => sum + b.rating, 0) / books.length).toFixed(1),
    icon: 'Star',
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    label: '总评论数',
    value: formatNumber(books.reduce((sum, b) => sum + b.reviewCount, 0)),
    icon: 'ChatDotRound',
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    label: '平均价格',
    value: '¥' + (books.reduce((sum, b) => sum + b.price, 0) / books.length).toFixed(2),
    icon: 'Money',
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  }
])

const topBooks = computed(() => books.slice(0, 10))

const yearStats = computed((): YearStats[] => {
  const yearMap = new Map<number, YearStats>()
  books.forEach(book => {
    if (!yearMap.has(book.publishYear)) {
      yearMap.set(book.publishYear, {
        year: book.publishYear,
        bookCount: 0,
        avgRating: 0,
        avgPrice: 0,
        totalReviews: 0
      })
    }
    const stats = yearMap.get(book.publishYear)!
    stats.bookCount++
    stats.avgRating += book.rating
    stats.avgPrice += book.price
    stats.totalReviews += book.reviewCount
  })
  
  const result: YearStats[] = []
  yearMap.forEach(stats => {
    result.push({
      ...stats,
      avgRating: Number((stats.avgRating / stats.bookCount).toFixed(2)),
      avgPrice: Number((stats.avgPrice / stats.bookCount).toFixed(2))
    })
  })
  return result.sort((a, b) => a.year - b.year)
})

const categoryStats = computed((): CategoryStats[] => {
  const catMap = new Map<string, CategoryStats>()
  categories.forEach(cat => {
    catMap.set(cat.value, {
      category: cat.value,
      bookCount: 0,
      avgRating: 0,
      avgPrice: 0,
      avgReviewCount: 0
    })
  })
  
  books.forEach(book => {
    const stats = catMap.get(book.category)
    if (stats) {
      stats.bookCount++
      stats.avgRating += book.rating
      stats.avgPrice += book.price
      stats.avgReviewCount += book.reviewCount
    }
  })
  
  const result: CategoryStats[] = []
  catMap.forEach(stats => {
    if (stats.bookCount > 0) {
      result.push({
        ...stats,
        avgRating: Number((stats.avgRating / stats.bookCount).toFixed(2)),
        avgPrice: Number((stats.avgPrice / stats.bookCount).toFixed(2)),
        avgReviewCount: Math.round(stats.avgReviewCount / stats.bookCount)
      })
    }
  })
  return result
})

function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toString()
}

function initTrendChart() {
  if (!trendChartRef.value) return
  trendChart = echarts.init(trendChartRef.value)
  
  updateTrendChart()
  
  window.addEventListener('resize', () => trendChart?.resize())
}

function updateTrendChart() {
  if (!trendChart) return
  
  let dataKey: keyof YearStats = 'bookCount'
  let unit = '本'
  
  if (trendType.value === 'rating') {
    dataKey = 'avgRating'
    unit = '分'
  } else if (trendType.value === 'price') {
    dataKey = 'avgPrice'
    unit = '元'
  }
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>{c} ' + unit
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: yearStats.value.map(s => s.year)
    },
    yAxis: {
      type: 'value'
    },
    series: [{
      name: '趋势',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: {
        width: 3,
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#667eea' },
          { offset: 1, color: '#764ba2' }
        ])
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(102, 126, 234, 0.3)' },
          { offset: 1, color: 'rgba(118, 75, 162, 0.05)' }
        ])
      },
      itemStyle: {
        color: '#667eea'
      },
      data: yearStats.value.map(s => s[dataKey])
    }]
  }
  
  trendChart.setOption(option)
}

function initCategoryChart() {
  if (!categoryChartRef.value) return
  categoryChart = echarts.init(categoryChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}本 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: {
        fontSize: 12
      }
    },
    series: [{
      name: '类别分布',
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: false
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 14,
          fontWeight: 'bold'
        }
      },
      data: categoryStats.value.map(s => ({
        value: s.bookCount,
        name: s.category
      }))
    }],
    color: ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#feca57']
  }
  
  categoryChart.setOption(option)
  
  window.addEventListener('resize', () => categoryChart?.resize())
}

function initFictionChart() {
  if (!fictionChartRef.value) return
  fictionChart = echarts.init(fictionChartRef.value)
  
  const fictionBooks = books.filter(b => b.isFiction)
  const nonFictionBooks = books.filter(b => !b.isFiction)
  
  const fictionData = {
    avgRating: (fictionBooks.reduce((s, b) => s + b.rating, 0) / fictionBooks.length).toFixed(2),
    avgPrice: (fictionBooks.reduce((s, b) => s + b.price, 0) / fictionBooks.length).toFixed(2),
    avgReviews: Math.round(fictionBooks.reduce((s, b) => s + b.reviewCount, 0) / fictionBooks.length),
    count: fictionBooks.length
  }
  
  const nonFictionData = {
    avgRating: (nonFictionBooks.reduce((s, b) => s + b.rating, 0) / nonFictionBooks.length).toFixed(2),
    avgPrice: (nonFictionBooks.reduce((s, b) => s + b.price, 0) / nonFictionBooks.length).toFixed(2),
    avgReviews: Math.round(nonFictionBooks.reduce((s, b) => s + b.reviewCount, 0) / nonFictionBooks.length),
    count: nonFictionBooks.length
  }
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['小说类', '非小说类'],
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['平均评分', '平均价格(元)', '平均评论数', '图书数量']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '小说类',
        type: 'bar',
        data: [fictionData.avgRating, fictionData.avgPrice, fictionData.avgReviews, fictionData.count],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      },
      {
        name: '非小说类',
        type: 'bar',
        data: [nonFictionData.avgRating, nonFictionData.avgPrice, nonFictionData.avgReviews, nonFictionData.count],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#4facfe' },
            { offset: 1, color: '#00f2fe' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  }
  
  fictionChart.setOption(option)
  
  window.addEventListener('resize', () => fictionChart?.resize())
}

watch(trendType, () => {
  updateTrendChart()
})

onMounted(() => {
  initTrendChart()
  initCategoryChart()
  initFictionChart()
})

onBeforeUnmount(() => {
  trendChart?.dispose()
  categoryChart?.dispose()
  fictionChart?.dispose()
})
</script>

<style scoped>
.overview-page {
  width: 100%;
}

.stat-card {
  border-radius: 12px;
  padding: 24px;
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  margin-bottom: 12px;
  opacity: 0.9;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.rating-high {
  color: #e6a23c;
  font-weight: 600;
}
</style>
