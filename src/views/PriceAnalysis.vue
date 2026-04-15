<template>
  <div class="price-analysis-page">
    <el-row :gutter="20">
      <el-col :span="6" v-for="stat in priceStats" :key="stat.label">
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
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>价格与评分散点图</span>
              <div class="legend-box">
                <span class="legend-item">
                  <span class="legend-dot" style="background: #667eea"></span>
                  小说类
                </span>
                <span class="legend-item">
                  <span class="legend-dot" style="background: #4facfe"></span>
                  非小说类
                </span>
                <span class="legend-item">
                  <span class="legend-dot" style="background: #ff6b6b"></span>
                  高性价比区域
                </span>
              </div>
            </div>
          </template>
          <div ref="scatterChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>性价比指数分布</span>
          </template>
          <div ref="valueChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>各价格区间评分分布</span>
          </template>
          <div ref="boxChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>价格-评论数趋势</span>
          </template>
          <div ref="reviewChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span>高性价比图书推荐</span>
          <el-tag type="success">
            推荐规则: 评分 ≥ 4.5 且 价格 ≤ ¥50
          </el-tag>
        </div>
      </template>
      <el-table :data="valueBooks" style="width: 100%" stripe>
        <el-table-column prop="id" label="ID" width="70" align="center" />
        <el-table-column prop="title" label="书名" min-width="180" show-overflow-tooltip />
        <el-table-column prop="author" label="作者" width="100" />
        <el-table-column prop="category" label="类别" width="100">
          <template #default="scope">
            <el-tag size="small" :type="getCategoryType(scope.row.category)">
              {{ scope.row.category }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格" width="100" align="center">
          <template #default="scope">
            <span class="price-low">¥{{ scope.row.price.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="rating" label="评分" width="120" align="center">
          <template #default="scope">
            <el-rate
              :model-value="scope.row.rating"
              disabled
              show-score
              text-color="#ff9900"
            />
          </template>
        </el-table-column>
        <el-table-column prop="reviewCount" label="评论数" width="100" align="center">
          <template #default="scope">
            <span>{{ formatNumber(scope.row.reviewCount) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="性价比指数" width="120" align="center">
          <template #default="scope">
            <el-progress
              :percentage="getValueIndex(scope.row)"
              :color="getValueColor(scope.row)"
              :stroke-width="10"
            />
          </template>
        </el-table-column>
        <el-table-column label="推荐等级" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getRecommendType(scope.row)" size="large">
              {{ getRecommendLevel(scope.row) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card shadow="hover" style="margin-top: 20px">
      <template #header>
        <span>各价格区间统计分析</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="6" v-for="(rangeData, index) in priceRangeStats" :key="index">
          <div class="price-range-card" :style="{ background: rangeData.gradient }">
            <div class="price-range">{{ rangeData.range }}</div>
            <div class="range-stats">
              <div class="stat-item">
                <span class="stat-num">{{ rangeData.count }}</span>
                <span class="stat-label">图书数</span>
              </div>
              <div class="stat-item">
                <span class="stat-num">{{ rangeData.avgRating }}</span>
                <span class="stat-label">平均评分</span>
              </div>
              <div class="stat-item">
                <span class="stat-num">{{ rangeData.avgReviews }}</span>
                <span class="stat-label">平均评论</span>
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
import { books } from '@/data/books'
import type { Book, PriceRatingData } from '@/types/book'

const scatterChartRef = ref<HTMLElement>()
const valueChartRef = ref<HTMLElement>()
const boxChartRef = ref<HTMLElement>()
const reviewChartRef = ref<HTMLElement>()

let scatterChart: echarts.ECharts | null = null
let valueChart: echarts.ECharts | null = null
let boxChart: echarts.ECharts | null = null
let reviewChart: echarts.ECharts | null = null

const priceStats = computed(() => {
  const minPrice = Math.min(...books.map(b => b.price))
  const maxPrice = Math.max(...books.map(b => b.price))
  const avgPrice = (books.reduce((s, b) => s + b.price, 0) / books.length).toFixed(2)
  const highValueCount = books.filter(b => b.rating >= 4.5 && b.price <= 50).length
  
  return [
    {
      label: '最低价格',
      value: '¥' + minPrice.toFixed(2),
      icon: 'ArrowDown',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      label: '最高价格',
      value: '¥' + maxPrice.toFixed(2),
      icon: 'ArrowUp',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      label: '平均价格',
      value: '¥' + avgPrice,
      icon: 'Money',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      label: '高性价比书',
      value: highValueCount + ' 本',
      icon: 'Medal',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    }
  ]
})

const valueBooks = computed(() => {
  return books
    .filter(b => b.rating >= 4.5 && b.price <= 50)
    .sort((a, b) => {
      const valueA = a.rating / a.price
      const valueB = b.rating / b.price
      return valueB - valueA
    })
})

const priceRangeStats = computed(() => {
  const ranges = [
    { min: 0, max: 30, label: '¥0-30', gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
    { min: 30, max: 50, label: '¥30-50', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
    { min: 50, max: 80, label: '¥50-80', gradient: 'linear-gradient(135deg, #feca57 0%, #ff9f43 100%)' },
    { min: 80, max: 999, label: '¥80+', gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)' }
  ]
  
  return ranges.map(range => {
    const rangeBooks = books.filter(b => b.price >= range.min && b.price < range.max)
    const count = rangeBooks.length
    const avgRating = count > 0 ? (rangeBooks.reduce((s, b) => s + b.rating, 0) / count).toFixed(2) : '0'
    const avgReviews = count > 0 ? Math.round(rangeBooks.reduce((s, b) => s + b.reviewCount, 0) / count) : 0
    
    return {
      range: range.label,
      gradient: range.gradient,
      count: count,
      avgRating: avgRating,
      avgReviews: formatNumber(avgReviews)
    }
  })
})

function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toString()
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

function getValueIndex(book: Book): number {
  const ratingScore = (book.rating / 5) * 60
  const priceScore = Math.max(0, (1 - book.price / 200)) * 30
  const reviewScore = Math.min(10, (book.reviewCount / 300000) * 10)
  return Math.round(ratingScore + priceScore + reviewScore)
}

function getValueColor(book: Book): string {
  const index = getValueIndex(book)
  if (index >= 80) return '#43e97b'
  if (index >= 60) return '#feca57'
  return '#ff6b6b'
}

function getRecommendType(book: Book): 'success' | 'warning' | 'danger' {
  const index = getValueIndex(book)
  if (index >= 80) return 'success'
  if (index >= 60) return 'warning'
  return 'danger'
}

function getRecommendLevel(book: Book): string {
  const index = getValueIndex(book)
  if (index >= 80) return '强烈推荐'
  if (index >= 60) return '推荐'
  return '一般'
}

function initScatterChart() {
  if (!scatterChartRef.value) return
  scatterChart = echarts.init(scatterChartRef.value)
  
  const fictionData = books.filter(b => b.isFiction).map(b => [
    b.price,
    b.rating,
    b.reviewCount / 1000,
    b.title,
    b.category
  ])
  
  const nonFictionData = books.filter(b => !b.isFiction).map(b => [
    b.price,
    b.rating,
    b.reviewCount / 1000,
    b.title,
    b.category
  ])
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        const data = params.data
        return `<strong>${data[3]}</strong><br/>
                类别: ${data[4]}<br/>
                价格: ¥${data[0]}<br/>
                评分: ${data[1]}分<br/>
                评论数: ${Math.round(data[2] * 1000)}`
      }
    },
    grid: {
      left: '5%',
      right: '5%',
      bottom: '10%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '价格(元)',
      splitLine: {
        lineStyle: {
          type: 'dashed'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '评分',
      min: 4,
      max: 5,
      splitLine: {
        lineStyle: {
          type: 'dashed'
        }
      }
    },
    visualMap: {
      show: false,
      min: 0,
      max: 350,
      inRange: {
        symbolSize: [10, 40]
      }
    },
    series: [
      {
        name: '小说类',
        type: 'scatter',
        symbolSize: (data: number[]) => Math.max(10, data[2] / 10),
        data: fictionData,
        itemStyle: {
          color: 'rgba(102, 126, 234, 0.7)',
          borderColor: '#667eea',
          borderWidth: 2
        },
        emphasis: {
          itemStyle: {
            color: '#667eea',
            shadowBlur: 20,
            shadowColor: 'rgba(102, 126, 234, 0.5)'
          }
        }
      },
      {
        name: '非小说类',
        type: 'scatter',
        symbolSize: (data: number[]) => Math.max(10, data[2] / 10),
        data: nonFictionData,
        itemStyle: {
          color: 'rgba(79, 172, 254, 0.7)',
          borderColor: '#4facfe',
          borderWidth: 2
        },
        emphasis: {
          itemStyle: {
            color: '#4facfe',
            shadowBlur: 20,
            shadowColor: 'rgba(79, 172, 254, 0.5)'
          }
        }
      },
      {
        name: '高性价比区域',
        type: 'scatter',
        data: [],
        markArea: {
          silent: true,
          itemStyle: {
            color: 'rgba(255, 107, 107, 0.1)',
            borderColor: '#ff6b6b',
            borderWidth: 2,
            borderType: 'dashed'
          },
          data: [
            [
              { xAxis: 0, yAxis: 4.5, name: '高性价比区域' },
              { xAxis: 50, yAxis: 5 }
            ]
          ]
        }
      }
    ]
  }
  
  scatterChart.setOption(option)
  window.addEventListener('resize', () => scatterChart?.resize())
}

function initValueChart() {
  if (!valueChartRef.value) return
  valueChart = echarts.init(valueChartRef.value)
  
  const valueData = books.map(b => ({
    name: b.title,
    value: getValueIndex(b),
    category: b.category
  })).sort((a, b) => b.value - a.value).slice(0, 15)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: any) => {
        const data = params[0]
        return `<strong>${data.name}</strong><br/>性价比指数: ${data.value}`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      max: 100
    },
    yAxis: {
      type: 'category',
      data: valueData.map(d => d.name),
      axisLabel: {
        fontSize: 10,
        overflow: 'truncate',
        width: 100
      }
    },
    series: [{
      type: 'bar',
      barWidth: '60%',
      data: valueData.map(d => ({
        value: d.value,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: d.value >= 80 ? '#43e97b' : d.value >= 60 ? '#feca57' : '#ff6b6b' },
            { offset: 1, color: d.value >= 80 ? '#38f9d7' : d.value >= 60 ? '#ff9f43' : '#ee5a6f' }
          ]),
          borderRadius: [0, 8, 8, 0]
        }
      }))
    }]
  }
  
  valueChart.setOption(option)
  window.addEventListener('resize', () => valueChart?.resize())
}

function initBoxChart() {
  if (!boxChartRef.value) return
  boxChart = echarts.init(boxChartRef.value)
  
  const ranges = [
    { min: 0, max: 30, label: '0-30' },
    { min: 30, max: 50, label: '30-50' },
    { min: 50, max: 80, label: '50-80' },
    { min: 80, max: 999, label: '80+' }
  ]
  
  const boxData = ranges.map(range => {
    const rangeBooks = books.filter(b => b.price >= range.min && b.price < range.max)
    const ratings = rangeBooks.map(b => b.rating).sort((a, b) => a - b)
    if (ratings.length === 0) return [0, 0, 0, 0, 0]
    
    const q1 = ratings[Math.floor(ratings.length * 0.25)]
    const median = ratings[Math.floor(ratings.length * 0.5)]
    const q3 = ratings[Math.floor(ratings.length * 0.75)]
    const min = ratings[0]
    const max = ratings[ratings.length - 1]
    
    return [min, q1, median, q3, max]
  })
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        const data = params.data
        return `<strong>${params.name}</strong><br/>
                最小值: ${data[0]}<br/>
                下四分位: ${data[1]}<br/>
                中位数: ${data[2]}<br/>
                上四分位: ${data[3]}<br/>
                最大值: ${data[4]}`
      }
    },
    grid: {
      left: '5%',
      right: '5%',
      bottom: '10%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ranges.map(r => '¥' + r.label),
      name: '价格区间'
    },
    yAxis: {
      type: 'value',
      name: '评分',
      min: 4,
      max: 5
    },
    series: [{
      type: 'boxplot',
      data: boxData,
      itemStyle: {
        color: '#667eea',
        borderColor: '#764ba2'
      }
    }]
  }
  
  boxChart.setOption(option)
  window.addEventListener('resize', () => boxChart?.resize())
}

function initReviewChart() {
  if (!reviewChartRef.value) return
  reviewChart = echarts.init(reviewChartRef.value)
  
  const sortedBooks = [...books].sort((a, b) => a.price - b.price)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const data = params[0]
        const book = sortedBooks[data.dataIndex]
        return `<strong>${book.title}</strong><br/>
                价格: ¥${book.price}<br/>
                评论数: ${formatNumber(book.reviewCount)}`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: sortedBooks.map(b => b.title),
      axisLabel: {
        show: false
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
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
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
      data: sortedBooks.map(b => b.reviewCount)
    }]
  }
  
  reviewChart.setOption(option)
  window.addEventListener('resize', () => reviewChart?.resize())
}

onMounted(() => {
  initScatterChart()
  initValueChart()
  initBoxChart()
  initReviewChart()
})

onBeforeUnmount(() => {
  scatterChart?.dispose()
  valueChart?.dispose()
  boxChart?.dispose()
  reviewChart?.dispose()
})
</script>

<style scoped>
.price-analysis-page {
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

.legend-box {
  display: flex;
  gap: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #606266;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.price-low {
  color: #67c23a;
  font-weight: 600;
  font-size: 16px;
}

.price-range-card {
  border-radius: 12px;
  padding: 20px;
  color: #fff;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s ease;
}

.price-range-card:hover {
  transform: translateY(-5px);
}

.price-range {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 16px;
  text-align: center;
}

.range-stats {
  display: flex;
  justify-content: space-around;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-num {
  font-size: 20px;
  font-weight: 700;
}

.stat-label {
  font-size: 12px;
  opacity: 0.9;
}
</style>
