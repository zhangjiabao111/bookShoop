<template>
  <div class="query-page">
    <el-card shadow="hover" class="search-card">
      <template #header>
        <div class="search-header">
          <el-icon :size="20"><Search /></el-icon>
          <span>多条件组合查询</span>
        </div>
      </template>
      <el-form :model="queryForm" label-width="100px" inline>
        <el-form-item label="书名">
          <el-input
            v-model="queryForm.title"
            placeholder="请输入书名"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="作者">
          <el-input
            v-model="queryForm.author"
            placeholder="请输入作者"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="类别">
          <el-select
            v-model="queryForm.category"
            placeholder="请选择类别"
            clearable
            style="width: 180px"
          >
            <el-option
              v-for="cat in categories"
              :key="cat.value"
              :label="cat.label"
              :value="cat.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="是否小说">
          <el-select
            v-model="queryForm.isFiction"
            placeholder="请选择"
            clearable
            style="width: 120px"
          >
            <el-option label="是" :value="true" />
            <el-option label="否" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item label="出版年份">
          <el-select
            v-model="queryForm.minYear"
            placeholder="开始年份"
            clearable
            style="width: 100px"
          >
            <el-option v-for="year in years" :key="year" :label="year" :value="year" />
          </el-select>
          <span class="separator">至</span>
          <el-select
            v-model="queryForm.maxYear"
            placeholder="结束年份"
            clearable
            style="width: 100px"
          >
            <el-option v-for="year in years" :key="year" :label="year" :value="year" />
          </el-select>
        </el-form-item>
        <el-form-item label="价格区间">
          <el-input-number
            v-model="queryForm.minPrice"
            :min="0"
            :max="500"
            placeholder="最低价"
            style="width: 100px"
            controls-position="right"
          />
          <span class="separator">至</span>
          <el-input-number
            v-model="queryForm.maxPrice"
            :min="0"
            :max="500"
            placeholder="最高价"
            style="width: 100px"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="最低评分">
          <el-rate
            v-model="queryForm.minRating"
            :max="5"
            show-text
            :texts="['0分', '1分', '2分', '3分', '4分', '5分']"
          />
        </el-form-item>
        <el-form-item class="action-buttons">
          <el-button type="primary" @click="handleSearch" :icon="Search">
            查询
          </el-button>
          <el-button @click="handleReset" :icon="Refresh">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" style="margin-top: 20px">
      <template #header>
        <div class="result-header">
          <span>查询结果</span>
          <el-tag type="primary">共 {{ total }} 条记录</el-tag>
        </div>
      </template>
      <el-table
        :data="tableData"
        style="width: 100%"
        v-loading="loading"
        stripe
      >
        <el-table-column prop="id" label="ID" width="70" align="center" />
        <el-table-column prop="title" label="书名" min-width="180" show-overflow-tooltip>
          <template #default="scope">
            <el-link type="primary" @click="showDetail(scope.row)">
              {{ scope.row.title }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column prop="author" label="作者" width="100" />
        <el-table-column prop="publishYear" label="出版年份" width="100" align="center" />
        <el-table-column prop="category" label="类别" width="100">
          <template #default="scope">
            <el-tag size="small" :type="getCategoryType(scope.row.category)">
              {{ scope.row.category }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格" width="100" align="center">
          <template #default="scope">
            <span class="price">¥{{ scope.row.price.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="rating" label="评分" width="120" align="center">
          <template #default="scope">
            <el-rate
              :model-value="scope.row.rating"
              disabled
              show-score
              text-color="#ff9900"
              score-template="{value}"
            />
          </template>
        </el-table-column>
        <el-table-column prop="reviewCount" label="评论数" width="100" align="center">
          <template #default="scope">
            <span>{{ formatNumber(scope.row.reviewCount) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="isFiction" label="类型" width="80" align="center">
          <template #default="scope">
            <el-tag size="small" :type="scope.row.isFiction ? 'success' : 'info'">
              {{ scope.row.isFiction ? '小说' : '非小说' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="showDetail(scope.row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="detailVisible" title="图书详情" width="600px">
      <el-descriptions :column="2" border v-if="currentBook">
        <el-descriptions-item label="书名" :span="2">
          <strong>{{ currentBook.title }}</strong>
        </el-descriptions-item>
        <el-descriptions-item label="作者">{{ currentBook.author }}</el-descriptions-item>
        <el-descriptions-item label="出版年份">{{ currentBook.publishYear }}</el-descriptions-item>
        <el-descriptions-item label="类别">
          <el-tag :type="getCategoryType(currentBook.category)">
            {{ currentBook.category }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="子类别">{{ currentBook.subCategory }}</el-descriptions-item>
        <el-descriptions-item label="价格">
          <span class="price">¥{{ currentBook.price.toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="评分">
          <el-rate
            :model-value="currentBook.rating"
            disabled
            show-score
            text-color="#ff9900"
          />
        </el-descriptions-item>
        <el-descriptions-item label="评论数">{{ formatNumber(currentBook.reviewCount) }}</el-descriptions-item>
        <el-descriptions-item label="销售排名">第{{ currentBook.salesRank }}名</el-descriptions-item>
        <el-descriptions-item label="类型">
          <el-tag :type="currentBook.isFiction ? 'success' : 'info'">
            {{ currentBook.isFiction ? '小说类' : '非小说类' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="简介" :span="2">
          {{ currentBook.description }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { books, categories, years } from '@/data/books'
import type { Book } from '@/types/book'

interface QueryForm {
  title: string
  author: string
  category: string | null
  isFiction: boolean | null
  minYear: number | null
  maxYear: number | null
  minPrice: number | null
  maxPrice: number | null
  minRating: number
}

const queryForm = ref<QueryForm>({
  title: '',
  author: '',
  category: null,
  isFiction: null,
  minYear: null,
  maxYear: null,
  minPrice: null,
  maxPrice: null,
  minRating: 0
})

const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const detailVisible = ref(false)
const currentBook = ref<Book | null>(null)

const filteredBooks = ref<Book[]>([])

const tableData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredBooks.value.slice(start, end)
})

const total = computed(() => filteredBooks.value.length)

function filterBooks() {
  loading.value = true
  setTimeout(() => {
    let result = [...books]
    
    if (queryForm.value.title) {
      result = result.filter(b => 
        b.title.toLowerCase().includes(queryForm.value.title.toLowerCase())
      )
    }
    
    if (queryForm.value.author) {
      result = result.filter(b => 
        b.author.toLowerCase().includes(queryForm.value.author.toLowerCase())
      )
    }
    
    if (queryForm.value.category) {
      result = result.filter(b => b.category === queryForm.value.category)
    }
    
    if (queryForm.value.isFiction !== null) {
      result = result.filter(b => b.isFiction === queryForm.value.isFiction)
    }
    
    if (queryForm.value.minYear) {
      result = result.filter(b => b.publishYear >= queryForm.value.minYear!)
    }
    
    if (queryForm.value.maxYear) {
      result = result.filter(b => b.publishYear <= queryForm.value.maxYear!)
    }
    
    if (queryForm.value.minPrice !== null) {
      result = result.filter(b => b.price >= queryForm.value.minPrice!)
    }
    
    if (queryForm.value.maxPrice !== null) {
      result = result.filter(b => b.price <= queryForm.value.maxPrice!)
    }
    
    if (queryForm.value.minRating > 0) {
      result = result.filter(b => b.rating >= queryForm.value.minRating)
    }
    
    filteredBooks.value = result
    currentPage.value = 1
    loading.value = false
  }, 300)
}

function handleSearch() {
  filterBooks()
}

function handleReset() {
  queryForm.value = {
    title: '',
    author: '',
    category: null,
    isFiction: null,
    minYear: null,
    maxYear: null,
    minPrice: null,
    maxPrice: null,
    minRating: 0
  }
  filterBooks()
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

function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toString()
}

function showDetail(book: Book) {
  currentBook.value = book
  detailVisible.value = true
}

onMounted(() => {
  filterBooks()
})

watch([currentPage, pageSize], () => {
})
</script>

<style scoped>
.query-page {
  width: 100%;
}

.search-card {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.9) 100%);
}

.search-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.separator {
  margin: 0 8px;
  color: #909399;
}

.action-buttons {
  margin-left: auto;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  color: #f56c6c;
  font-weight: 600;
}

:deep(.el-form-item) {
  margin-bottom: 18px;
}
</style>
