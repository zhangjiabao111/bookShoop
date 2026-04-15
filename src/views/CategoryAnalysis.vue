<template>
  <div class="category-analysis-page">
    <el-row :gutter="20">
      <el-col :span="6" v-for="stat in categoryStatsSummary" :key="stat.label">
        <div class="stat-card" :style="{ background: stat.gradient }">
          <div class="stat-icon">
            <el-icon :size="28"><component :is="stat.icon" /></el-icon>
          </div>
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>各类别图书数量分布</span>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>各类别平均评分对比</span>
          </template>
          <div ref="ratingBarChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>各类别平均价格对比</span>
          </template>
          <div ref="priceBarChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>各类别平均评论数</span>
          </template>
          <div ref="reviewsChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>小说 vs 非小说 综合对比</span>
          </template>
          <div ref="radarChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span>各类别详细数据</span>
          <el-tag type="primary">点击表头可排序</el-tag>
        </div>
      </template>
      <el-table :data="sortedCategoryStats" style="width: 100%" stripe @sort-change="handleSortChange">
        <el-table-column prop="category" label="类别" width="120">
          <template #default="scope">
            <div class="category-cell">
              <span class="color-dot" :style="{ background: getCategoryColor(scope.row.category) }"></span>
              <el-tag :type="getCategoryType(scope.row.category)" size="large">
                {{ scope.row.category }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="bookCount" label="图书数量" width="150" align="center" sortable="custom">
          <template #default="scope">
            <div class="progress-wrapper">
              <el-progress
                :percentage="(scope.row.bookCount / maxCount) * 100"
                :format="() => scope.row.bookCount + ' 本'"
                :stroke-width="10"
                :color="getCategoryColor(scope.row.category)"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="avgRating" label="平均评分" width="150" align="center" sortable="custom">
          <template #default="scope">
            <el-rate :model-value="scope.row.avgRating" disabled show-score text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column prop="avgPrice" label="平均价格" width="120" align="center" sortable="custom">
          <template #default="scope">
            <span class="price">¥{{ scope.row.avgPrice.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="avgReviewCount" label="平均评论数" width="120" align="center" sortable="custom">
          <template #default="scope">
            <span class="review-count">{{ formatNumber(scope.row.avgReviewCount) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="热门指数" align="center">
          <template #default="scope">
            <el-progress
              type="dashboard"
              :percentage="getHotIndex(scope.row)"
              :width="80"
              :stroke-width="8"
              :color="getCategoryColor(scope.row.category)"
            >
              <template #default="{ percentage }">
                <span class="hot-value">{{ percentage }}</span>
              </template>
            </el-progress>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card shadow="hover" style="margin-top: 20px">
      <template #header>
        <span>各类别 TOP3 热门图书</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="8" v-for="(topBooks, category) in topBooksByCategory" :key="category">
          <div class="category-top-box">
            <div class="category-title">
              <span class="color-dot" :style="{ background: getCategoryColor(category) }"></span>
              <span>{{ category }}</span>
            </div>
            <div v-for="(book, index) in topBooks" :key="book.id" class="top-book-item">
              <el-tag :type="index === 0 ? 'warning' : index === 1 ? 'info' : 'danger'" size="small">
                {{ index + 1 }}
              </el-tag>
              <div class="book-info">
                <div class="book-title" :title="book.title">{{ book.title }}</div>
                <div class="book-meta">
                  <span>评分: {{ book.rating }}</span>
                  <span>评论: {{ formatNumber(book.reviewCount) }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { books, categories } from '@/data/books'
import type { CategoryStats, Book } from '@/types/book'

const pieChartRef = ref<HTMLElement>()
const ratingBarChartRef = ref<HTMLElement>()
const priceBarChartRef = ref<HTMLElement>()
const reviewsChartRef = ref<HTMLElement>()
const radarChartRef = ref<HTMLElement>()

let pieChart: echarts.ECharts | null = null
let ratingBarChart: echarts.ECharts | null = null
let priceBarChart: echarts.ECharts | null = null
let reviewsChart: echarts.ECharts | null = null
let radarChart: echarts.ECharts | null = null

const sortProp = ref('bookCount')
const sortOrder = ref<'ascending' | 'descending'>('descending')

const categoryColors: Record<string, string> = {
  '文学小说': '#667eea',
  '科幻小说': '#f093fb',
  '悬疑推理': '#4facfe',
  '历史': '#43e97b',
  '经管': '#feca57',
  '心理': '#ff6b6b'
}

const categoryStats = computed(() => {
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

const sortedCategoryStats = computed(() => {
  const list = [...categoryStats.value]
  list.sort((a, b) => {
    let aVal: number | string = a.bookCount
    let bVal: number | string = b.bookCount
    
    if (sortProp.value === 'avgRating') {
      aVal = a.avgRating
      bVal = b.avgRating
    } else if (sortProp.value === 'avgPrice') {
      aVal = a.avgPrice
      bVal = b.avgPrice
    } else if (sortProp.value === 'avgReviewCount') {
      aVal = a.avgReviewCount
      bVal = b.avgReviewCount
    }
    
    if (sortOrder.value === 'ascending') {
      return aVal > bVal ? 1 : -1
    } else {
      return aVal < bVal ? 1 : -1
    }
  })
  return list
})

const maxCount = computed(() => Math.max(...categoryStats.value.map(s => s.bookCount), 1))

const topBooksByCategory = computed(() => {
  const result: Record<string, Book[]> = {}
  const catBooks = new Map<string, Book[]>()
  
  books.forEach(book => {
    if (!catBooks.has(book.category)) {
      catBooks.set(book.category, [])
    }
    catBooks.get(book.category)!.push(book)
  })
  
  catBooks.forEach((bookList, category) => {
    result[category] = bookList
      .sort((a, b) => {
        const scoreA = a.rating * 100000 + a.reviewCount
        const scoreB = b.rating * 100000 + b.reviewCount
        return scoreB - scoreA
      })
      .slice(0, 3)
  })
  
  return result
})

const fictionStats = computed(() => {
  const fictionBooks = books.filter(b => b.isFiction)
  const nonFictionBooks = books.filter(b => !b.isFiction)
  
  return {
    fiction: {
      count: fictionBooks.length,
      avgRating: fictionBooks.length > 0 ? Number((fictionBooks.reduce((s, b) => s + b.rating, 0) / fictionBooks.length).toFixed(2)) : 0,
      avgPrice: fictionBooks.length > 0 ? Number((fictionBooks.reduce((s, b) => s + b.price, 0) / fictionBooks.length).toFixed(2)) : 0,
      avgReviews: fictionBooks.length > 0 ? Math.round(fictionBooks.reduce((s, b) => s + b.reviewCount, 0) / fictionBooks.length) : 0
    },
    nonFiction: {
      count: nonFictionBooks.length,
      avgRating: nonFictionBooks.length > 0 ? Number((nonFictionBooks.reduce((s, b) => s + b.rating, 0) / nonFictionBooks.length).toFixed(2)) : 0,
      avgPrice: nonFictionBooks.length > 0 ? Number((nonFictionBooks.reduce((s, b) => s + b.price, 0) / nonFictionBooks.length).toFixed(2)) : 0,
      avgReviews: nonFictionBooks.length > 0 ? Math.round(nonFictionBooks.reduce((s, b) => s + b.reviewCount, 0) / nonFictionBooks.length) : 0
    }
  }
})

const categoryStatsSummary = computed(() => {
  const totalBooks = books.length
  const avgRating = (books.reduce((s, b) => s + b.rating, 0) / books.length).toFixed(2)
  const avgPrice = (books.reduce((s, b) => s + b.price, 0) / books.length).toFixed(2)
  const maxReviews = Math.max(...books.map(b => b.reviewCount))
  
  return [
    {
      label: '类别总数',
      value: categoryStats.value.length + ' 类',
      icon: 'Grid',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      label: '平均评分',
      value: avgRating + ' 分',
      icon: 'Star',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      label: '平均价格',
      value: '¥' + avgPrice,
      icon: 'Money',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      label: '最高评论',
      value: formatNumber(maxReviews),
      icon: 'ChatDotRound',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    }
  ]
})

function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toString()
}

function getCategoryColor(category: string): string {
  return categoryColors[category] || '#909399'
}

function getCategoryType(category: string): 'primary' | 'success' | 'warning' | 'danger' | 'info' {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'danger' | 'info'> = {
    '文学小说': 'primary',
    '科幻小说': 'success',
    '悬疑推理': 'warning',
    '历史': 'danger',
    '经管': 'info',
    '心理': 'primary'
  }
  return typeMap[category] || 'info'
}

function getHotIndex(row: CategoryStats): number {
  const countScore = (row.bookCount / maxCount.value) * 40
  const ratingScore = (row.avgRating / 5) * 30
  const reviewScore = (row.avgReviewCount / 300000) * 30
  return Math.min(100, Math.round(countScore + ratingScore + reviewScore))
}

function handleSortChange({ prop, order }: { prop: string; order: 'ascending' | 'descending' | null }) {
  if (order) {
    sortProp.value = prop
    sortOrder.value = order
  }
}

function initPieChart() {
  if (!pieChartRef.value) return
  pieChart = echarts.init(pieChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}本 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center'
    },
    series: [{
      name: '类别分布',
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['60%', '50%'],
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
        name: s.category,
        itemStyle: { color: getCategoryColor(s.category) }
      }))
    }]
  }
  
  pieChart.setOption(option)
  window.addEventListener('resize', () => pieChart?.resize())
}

function initRatingBarChart() {
  if (!ratingBarChartRef.value) return
  ratingBarChart = echarts.init(ratingBarChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>平均评分: {c}分'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      min: 0,
      max: 5
    },
    yAxis: {
      type: 'category',
      data: categoryStats.value.map(s => s.category)
    },
    series: [{
      name: '平均评分',
      type: 'bar',
      barWidth: '50%',
      itemStyle: {
        borderRadius: [0, 8, 8, 0],
        color: (params: any) => getCategoryColor(params.name as string)
      },
      data: categoryStats.value.map(s => ({
        value: s.avgRating,
        name: s.category,
        itemStyle: { color: getCategoryColor(s.category) }
      }))
    }]
  }
  
  ratingBarChart.setOption(option)
  window.addEventListener('resize', () => ratingBarChart?.resize())
}

function initPriceBarChart() {
  if (!priceBarChartRef.value) return
  priceBarChart = echarts.init(priceBarChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>平均价格: ¥{c}'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: categoryStats.value.map(s => s.category),
      axisLabel: {
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '价格(元)'
    },
    series: [{
      name: '平均价格',
      type: 'bar',
      barWidth: '50%',
      itemStyle: {
        borderRadius: [8, 8, 0, 0]
      },
      data: categoryStats.value.map(s => ({
        value: s.avgPrice,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: getCategoryColor(s.category) },
            { offset: 1, color: getCategoryColor(s.category) + '80' }
          ])
        }
      }))
    }]
  }
  
  priceBarChart.setOption(option)
  window.addEventListener('resize', () => priceBarChart?.resize())
}

function initReviewsChart() {
  if (!reviewsChartRef.value) return
  reviewsChart = echarts.init(reviewsChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: categoryStats.value.map(s => s.category),
      axisLabel: {
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '评论数',
      axisLabel: {
        formatter: (value: number) => {
          if (value >= 10000) return (value / 10000) + '万'
          return value.toString()
        }
      }
    },
    series: [{
      name: '平均评论数',
      type: 'bar',
      barWidth: '50%',
      itemStyle: {
        borderRadius: [8, 8, 0, 0]
      },
      data: categoryStats.value.map(s => ({
        value: s.avgReviewCount,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: getCategoryColor(s.category) },
            { offset: 1, color: getCategoryColor(s.category) + '60' }
          ])
        }
      }))
    }]
  }
  
  reviewsChart.setOption(option)
  window.addEventListener('resize', () => reviewsChart?.resize())
}

function initRadarChart() {
  if (!radarChartRef.value) return
  radarChart = echarts.init(radarChartRef.value)
  
  const maxCount = Math.max(fictionStats.value.fiction.count, fictionStats.value.nonFiction.count)
  const maxRating = 5
  const maxPrice = Math.max(fictionStats.value.fiction.avgPrice, fictionStats.value.nonFiction.avgPrice)
  const maxReviews = Math.max(fictionStats.value.fiction.avgReviews, fictionStats.value.nonFiction.avgReviews)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      data: ['小说类', '非小说类'],
      top: 0
    },
    radar: {
      indicator: [
        { name: '图书数量', max: maxCount * 1.2 },
        { name: '平均评分', max: maxRating },
        { name: '平均价格', max: maxPrice * 1.2 },
        { name: '平均评论', max: maxReviews * 1.2 }
      ],
      center: ['50%', '55%']
    },
    series: [{
      name: '综合对比',
      type: 'radar',
      data: [
        {
          value: [
            fictionStats.value.fiction.count,
            fictionStats.value.fiction.avgRating,
            fictionStats.value.fiction.avgPrice,
            fictionStats.value.fiction.avgReviews
          ],
          name: '小说类',
          areaStyle: {
            color: 'rgba(102, 126, 234, 0.3)'
          },
          lineStyle: {
            color: '#667eea',
            width: 2
          },
          itemStyle: {
            color: '#667eea'
          }
        },
        {
          value: [
            fictionStats.value.nonFiction.count,
            fictionStats.value.nonFiction.avgRating,
            fictionStats.value.nonFiction.avgPrice,
            fictionStats.value.nonFiction.avgReviews
          ],
          name: '非小说类',
          areaStyle: {
            color: 'rgba(79, 172, 254, 0.3)'
          },
          lineStyle: {
            color: '#4facfe',
            width: 2
          },
          itemStyle: {
            color: '#4facfe'
          }
        }
      ]
    }]
  }
  
  radarChart.setOption(option)
  window.addEventListener('resize', () => radarChart?.resize())
}

onMounted(() => {
  initPieChart()
  initRatingBarChart()
  initPriceBarChart()
  initReviewsChart()
  initRadarChart()
})

onBeforeUnmount(() => {
  pieChart?.dispose()
  ratingBarChart?.dispose()
  priceBarChart?.dispose()
  reviewsChart?.dispose()
  radarChart?.dispose()
})
</script>

<style scoped>
.category-analysis-page {
  width: 100%;
}

.stat-card {
  border-radius: 12px;
  padding: 20px;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  opacity: 0.9;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 2px;
}

.stat-label {
  font-size: 13px;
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

.category-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.progress-wrapper {
  padding: 5px 0;
}

.price {
  color: #f56c6c;
  font-weight: 600;
  font-size: 16px;
}

.review-count {
  color: #409eff;
  font-weight: 500;
}

.hot-value {
  font-size: 18px;
  color: #667eea;
  font-weight: 600;
}

.category-top-box {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  padding: 16px;
}

.category-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 15px;
  color: #303133;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #dee2e6;
}

.top-book-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px dashed #dee2e6;
}

.top-book-item:last-child {
  border-bottom: none;
}

.book-info {
  flex: 1;
  min-width: 0;
}

.book-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 4px;
}

.book-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
}
</style>
