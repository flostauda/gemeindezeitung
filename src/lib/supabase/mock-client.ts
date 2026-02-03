import {
  mockTenants,
  mockProfiles,
  mockPosts,
  mockVereine,
  mockVeranstaltungen,
  mockCategories,
  mockUser,
} from '@/lib/mock-data'

type MockData = {
  tenants: typeof mockTenants
  profiles: typeof mockProfiles
  posts: typeof mockPosts
  vereine: typeof mockVereine
  veranstaltungen: typeof mockVeranstaltungen
  categories: typeof mockCategories
}

const data: MockData = {
  tenants: mockTenants,
  profiles: mockProfiles,
  posts: mockPosts,
  vereine: mockVereine,
  veranstaltungen: mockVeranstaltungen,
  categories: mockCategories,
}

type TableName = keyof MockData

function createMockQueryBuilder<T extends TableName>(tableName: T) {
  let result = [...data[tableName]] as MockData[T]
  let filters: Array<{ column: string; value: unknown; op: string }> = []
  let orderColumn: string | null = null
  let orderAsc = true
  let limitCount: number | null = null
  let selectColumns: string | null = null
  let isSingle = false
  let isCount = false

  const builder = {
    select(columns?: string, options?: { count?: string; head?: boolean }) {
      selectColumns = columns || '*'
      if (options?.count) isCount = true
      return builder
    },
    eq(column: string, value: unknown) {
      filters.push({ column, value, op: 'eq' })
      return builder
    },
    gte(column: string, value: unknown) {
      filters.push({ column, value, op: 'gte' })
      return builder
    },
    order(column: string, options?: { ascending?: boolean }) {
      orderColumn = column
      orderAsc = options?.ascending ?? true
      return builder
    },
    limit(count: number) {
      limitCount = count
      return builder
    },
    single() {
      isSingle = true
      return builder
    },
    then(resolve: (value: { data: unknown; error: null; count?: number }) => void) {
      let filtered = [...data[tableName]] as Record<string, unknown>[]

      for (const filter of filters) {
        filtered = filtered.filter((item) => {
          if (filter.op === 'eq') return item[filter.column] === filter.value
          if (filter.op === 'gte') return (item[filter.column] as string) >= (filter.value as string)
          return true
        })
      }

      if (orderColumn) {
        filtered.sort((a, b) => {
          const aVal = a[orderColumn!] as string
          const bVal = b[orderColumn!] as string
          if (aVal < bVal) return orderAsc ? -1 : 1
          if (aVal > bVal) return orderAsc ? 1 : -1
          return 0
        })
      }

      if (limitCount) {
        filtered = filtered.slice(0, limitCount)
      }

      // Handle joins in select
      if (selectColumns && selectColumns.includes(':')) {
        filtered = filtered.map((item) => {
          const newItem = { ...item }
          const joinMatches = selectColumns!.matchAll(/(\w+):(\w+)\(([^)]+)\)/g)
          for (const match of joinMatches) {
            const [, alias, joinTable, joinColumns] = match
            const joinData = data[joinTable as TableName] as Record<string, unknown>[]
            const foreignKey = `${alias}_id`
            const joinedItem = joinData.find((j) => j.id === item[foreignKey])
            if (joinedItem) {
              const cols = joinColumns.split(',').map((c) => c.trim())
              newItem[alias] = cols.reduce(
                (acc, col) => ({ ...acc, [col]: joinedItem[col] }),
                {}
              )
            } else {
              newItem[alias] = null
            }
          }
          return newItem
        })
      }

      if (isCount) {
        resolve({ data: null, error: null, count: filtered.length })
      } else if (isSingle) {
        resolve({ data: filtered[0] || null, error: null })
      } else {
        resolve({ data: filtered, error: null })
      }
    },
  }

  return builder
}

function createMockInsertBuilder<T extends TableName>(tableName: T) {
  return {
    insert(newData: Record<string, unknown>) {
      const newItem = { id: `new-${Date.now()}`, ...newData }
      ;(data[tableName] as Record<string, unknown>[]).push(newItem)
      return {
        select() {
          return {
            single() {
              return Promise.resolve({ data: newItem, error: null })
            },
            then(resolve: (value: { data: unknown; error: null }) => void) {
              resolve({ data: newItem, error: null })
            },
          }
        },
        then(resolve: (value: { data: unknown; error: null }) => void) {
          resolve({ data: newItem, error: null })
        },
      }
    },
  }
}

function createMockUpdateBuilder<T extends TableName>(tableName: T) {
  let targetId: string | null = null

  return {
    update(updateData: Record<string, unknown>) {
      return {
        eq(column: string, value: string) {
          if (column === 'id') targetId = value
          return {
            then(resolve: (value: { data: unknown; error: null }) => void) {
              const items = data[tableName] as Record<string, unknown>[]
              const index = items.findIndex((item) => item.id === targetId)
              if (index !== -1) {
                items[index] = { ...items[index], ...updateData }
              }
              resolve({ data: items[index], error: null })
            },
          }
        },
      }
    },
  }
}

function createMockDeleteBuilder<T extends TableName>(tableName: T) {
  return {
    delete() {
      return {
        eq(column: string, value: string) {
          return {
            then(resolve: (value: { data: null; error: null }) => void) {
              const items = data[tableName] as Record<string, unknown>[]
              const index = items.findIndex((item) => (item as Record<string, unknown>)[column] === value)
              if (index !== -1) {
                items.splice(index, 1)
              }
              resolve({ data: null, error: null })
            },
          }
        },
      }
    },
  }
}

export function createMockClient() {
  return {
    from<T extends TableName>(tableName: T) {
      return {
        ...createMockQueryBuilder(tableName),
        ...createMockInsertBuilder(tableName),
        ...createMockUpdateBuilder(tableName),
        ...createMockDeleteBuilder(tableName),
      }
    },
    auth: {
      getUser() {
        return Promise.resolve({
          data: { user: mockUser },
          error: null,
        })
      },
      signInWithPassword({ email, password }: { email: string; password: string }) {
        if (email === 'demo@example.com' && password === 'demo') {
          return Promise.resolve({ data: { user: mockUser }, error: null })
        }
        return Promise.resolve({
          data: { user: null },
          error: { message: 'Invalid credentials. Use demo@example.com / demo' },
        })
      },
      signOut() {
        return Promise.resolve({ error: null })
      },
    },
  }
}

export const isMockMode = () => {
  return !process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL === 'mock'
}
