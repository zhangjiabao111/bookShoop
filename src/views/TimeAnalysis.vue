<template>
  <div class="time-analysis-page">
    <el-row :gutter="20">
      <el-col :span="6" v-for="stat in yearStatsSummary" :key="stat.label">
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
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>各年份畅销书数量趋势</span>
              <el-tag type="primary">小说 vs 非小说</el-tag>
            </div>
          </template>
          <div ref="countChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>各年份平均评分趋势</span>
              <el-tag type="success">质量变化</el-tag>
            </div>
          </template>
          <div ref="ratingChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>各年份平均价格趋势</span>
              <el-tag type="warning">市场定价</el-tag>
            </div>
          </template>
          <div ref="priceChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>各年份总评论数趋势</span>
              <el-tag type="danger">关注度</el-tag>
            </div>
          </template>
          <div ref="reviewsChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span>年度数据详情</span>
          <el-tag type="info">可点击排序</el-tag>
        </div>
      </template>
      <el-table :data="yearStatsList" style="width: 100%" stripe @sort-change="handleSortChange">
        <el-table-column prop="year" label="年份" width="100" align="center" sortable="custom">
          <template #default="scope">
            <el-tag type="primary" size="large">{{ scope.row.year }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="bookCount" label="畅销书数量" width="150" align="center" sortable="custom">
          <template #default="scope">
            <div class="progress-cell">
              <el-progress
                :percentage="(scope.row.bookCount / maxCount) * 100"
                :format="() => scope.row.bookCount + ' 本'"
                :stroke-width="10"
                color="#667eea"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="avgRating" label="平均评分" width="150" align="center" sortable="custom">
          <template #default="scope">
            <el-rate :model-value="scope.row.avgRating" disabled show-score text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column prop="avgPrice" label="平均价格" width="150" align="center" sortable="custom">
          <template #default="scope">
            <span class="price">¥{{ scope.row.avgPrice.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalReviews" label="总评论数" align="center" sortable="custom">
          <template #default="scope">
            <span class="review-count">{{ formatNumber(scope.row.totalReviews) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="综合指数" align="center">
          <template #default="scope">
            <el-progress
              type="dashboard"
              :percentage="getCompositeIndex(scope.row)"
              :width="80"
              :stroke-width="8"
            >
              <template #default="{ percentage }">
                <span class="percentage-value">{{ percentage }}</span>
                <span class="percentage-label">指数</span>
              </template>
            </el-progress>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { books } from '@/data/books'
import type { YearStats } from '@/types/book'

const countChartRef = ref<HTMLElement>()
const ratingChartRef = ref<HTMLElement>()
const priceChartRef = ref<HTMLElement>()
const reviewsChartRef = ref<HTMLElement>()

let countChart: echarts.ECharts | null = null
let ratingChart: echarts.ECharts | null = null
let priceChart: echarts.ECharts | null = null
let reviewsChart: echarts.ECharts | null = null

const sortProp = ref('year')
const sortOrder = ref<'ascending' | 'descending'>('ascending')

const yearStats = computed(() => {
  const yearMap = new Map<number, {
    year: number
    totalCount: number
    fictionCount: number
    nonFictionCount: number
    avgRating: number
    avgPrice: number
    totalReviews: number
    totalRating: number
    totalPrice: number
  }>()
  
  const allYears = [2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019]
  
  allYears.forEach(year => {
    yearMap.set(year, {
      year,
      totalCount: 0,
      fictionCount: 0,
      nonFictionCount: 0,
      avgRating: 0,
      avgPrice: 0,
      totalReviews: 0,
      totalRating: 0,
      totalPrice: 0
    })
  })
  
  books.forEach(book => {
    const stats = yearMap.get(book.publishYear)
    if (stats) {
      stats.totalCount++
      if (book.isFiction) {
        stats.fictionCount++
      } else {
        stats.nonFictionCount++
      }
      stats.totalRating += book.rating
      stats.totalPrice += book.price
      stats.totalReviews += book.reviewCount
    }
  })
  
  const result: (YearStats & { fictionCount: number; nonFictionCount: number })[] = []
  yearMap.forEach(stats => {
    result.push({
      year: stats.year,
      bookCount: stats.totalCount,
      fictionCount: stats.fictionCount,
      nonFictionCount: stats.nonFictionCount,
      avgRating: stats.totalCount > 0 ? Number((stats.totalRating / stats.totalCount).toFixed(2)) : 0,
      avgPrice: stats.totalCount > 0 ? Number((stats.totalPrice / stats.totalCount).toFixed(2)) : 0,
      totalReviews: stats.totalReviews
    })
  })
  
  return result.sort((a, b) => a.year - b.year)
})

const sortedYearStats = computed(() => {
  const list = [...yearStats.value]
  list.sort((a, b) => {
    let aVal: number | string = a.year
    let bVal: number | string = b.year
    
    if (sortProp.value === 'bookCount') {
      aVal = a.bookCount
      bVal = b.bookCount
    } else if (sortProp.value === 'avgRating') {
      aVal = a.avgRating
      bVal = b.avgRating
    } else if (sortProp.value === 'avgPrice') {
      aVal = a.avgPrice
      bVal = b.avgPrice
    } else if (sortProp.value === 'totalReviews') {
      aVal = a.totalReviews
      bVal = b.totalReviews
    }
    
    if (sortOrder.value === 'ascending') {
      return aVal > bVal ? 1 : -1
    } else {
      return aVal < bVal ? 1 : -1
    }
  })
  return list
})

const yearStatsList = computed(() => sortedYearStats.value.filter(s => s.bookCount > 0))

const maxCount = computed(() => Math.max(...yearStats.value.map(s => s.bookCount), 1))

const yearStatsSummary = computed(() => {
  const activeYears = yearStats.value.filter(s => s.bookCount > 0)
  const totalBooks = activeYears.reduce((s, y) => s + y.bookCount, 0)
  const avgRating = activeYears.length > 0 
    ? (activeYears.reduce((s, y) => s + y.avgRating, 0) / activeYears.length).toFixed(2)
    : '0'
  const totalReviews = activeYears.reduce((s, y) => s + y.totalReviews, 0)
  
  return [
    {
      label: '统计年份',
      value: activeYears.length + ' 年',
      icon: 'Calendar',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      label: '总图书数',
      value: totalBooks + ' 本',
      icon: 'Reading',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      label: '平均评分',
      value: avgRating + ' 分',
      icon: 'Star',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      label: '总评论数',
      value: formatNumber(totalReviews),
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

function getCompositeIndex(row: YearStats & { fictionCount: number; nonFictionCount: number }): number {
  const countScore = (row.bookCount / maxCount.value) * 40
  const ratingScore = (row.avgRating / 5) * 30
  const reviewScore = (row.totalReviews / 500000) * 30
  return Math.round(countScore + ratingScore + reviewScore)
}

function handleSortChange({ prop, order }: { prop: string; order: 'ascending' | 'descending' | null }) {
  if (order) {
    sortProp.value = prop
    sortOrder.value = order
  }
}

function initCountChart() {
  if (!countChartRef.value) return
  countChart = echarts.init(countChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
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
      data: yearStats.value.map(s => s.year)
    },
    yAxis: {
      type: 'value',
      name: '数量(本)'
    },
    series: [
      {
        name: '小说类',
        type: 'bar',
        stack: 'total',
        emphasis: { focus: 'series' },
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' }
          ]),
          borderRadius: [4, 4, 0, 0]
        },
        data: yearStats.value.map(s => s.fictionCount || 0)
      },
      {
        name: '非小说类',
        type: 'bar',
        stack: 'total',
        emphasis: { focus: 'series' },
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#4facfe' },
            { offset: 1, color: '#00f2fe' }
          ]),
          borderRadius: [4, 4, 0, 0]
        },
        data: yearStats.value.map(s => s.nonFictionCount || 0)
      }
    ]
  }
  
  countChart.setOption(option)
  window.addEventListener('resize', () => countChart?.resize())
}

function initRatingChart() {
  if (!ratingChartRef.value) return
  ratingChart = echarts.init(ratingChartRef.value)
  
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
      boundaryGap: false,
      data: yearStats.value.map(s => s.year)
    },
    yAxis: {
      type: 'value',
      name: '评分',
      min: 0,
      max: 5
    },
    series: [{
      name: '平均评分',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 10,
      lineStyle: {
        width: 3,
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#f093fb' },
          { offset: 1, color: '#f5576c' }
        ])
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(240, 147, 251, 0.3)' },
          { offset: 1, color: 'rgba(245, 87, 108, 0.05)' }
        ])
      },
      itemStyle: {
        color: '#f093fb'
      },
      markLine: {
        data: [{ type: 'average', name: '平均值' }]
      },
      data: yearStats.value.map(s => s.avgRating || 0)
    }]
  }
  
  ratingChart.setOption(option)
  window.addEventListener('resize', () => ratingChart?.resize())
}

function initPriceChart() {
  if (!priceChartRef.value) return
  priceChart = echarts.init(priceChartRef.value)
  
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
      data: yearStats.value.map(s => s.year)
    },
    yAxis: {
      type: 'value',
      name: '价格(元)',
      min: 0
    },
    series: [{
      name: '平均价格',
      type: 'bar',
      barWidth: '50%',
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#43e97b' },
          { offset: 1, color: '#38f9d7' }
        ]),
        borderRadius: [8, 8, 0, 0]
      },
      markLine: {
        data: [{ type: 'average', name: '平均值' }]
      },
      data: yearStats.value.map(s => s.avgPrice || 0)
    }]
  }
  
  priceChart.setOption(option)
  window.addEventListener('resize', () => priceChart?.resize())
}

function initReviewsChart() {
  if (!reviewsChartRef.value) return
  reviewsChart = echarts.init(reviewsChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>总评论数: {c}'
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
      name: '总评论数',
      type: 'line',
      smooth: true,
      symbol: 'diamond',
      symbolSize: 10,
      lineStyle: {
        width: 3,
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#feca57' },
          { offset: 1, color: '#ff9f43' }
        ])
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(254, 202, 87, 0.3)' },
          { offset: 1, color: 'rgba(255, 159, 67, 0.05)' }
        ])
      },
      itemStyle: {
        color: '#feca57'
      },
      data: yearStats.value.map(s => s.totalReviews || 0)
    }]
  }
  
  reviewsChart.setOption(option)
  window.addEventListener('resize', () => reviewsChart?.resize())
}

onMounted(() => {
  initCountChart()
  initRatingChart()
  initPriceChart()
  initReviewsChart()
})

onBeforeUnmount(() => {
  countChart?.dispose()
  ratingChart?.dispose()
  priceChart?.dispose()
  reviewsChart?.dispose()
})
</script>

<style scoped>
.time-analysis-page {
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

.progress-cell {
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

.percentage-value {
  display: block;
  font-size: 20px;
  color: #667eea;
  font-weight: 600;
}

.percentage-label {
  display: block;
  font-size: 12px;
  color: #909399;
}
</style>
