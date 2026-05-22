export interface User {
  id: number
  name: string
  email: string
  roles: string[]
  photo?: string | null
  permissions: string[]
  profile?: string | null
}

export interface PageProps {
  auth: {
    user: User | null
  }
  flash: {
    success?: string | null
    error?: string | null
    warning?: string | null
  }
  app: {
    name: string
    school: string
    logo?: string | null
  }
  [key: string]: unknown
}

export interface PaginatedData<T> {
  data: T[]
  links: {
    first: string | null
    last: string | null
    prev: string | null
    next: string | null
  }
  meta: {
    current_page: number
    from: number | null
    last_page: number
    per_page: number
    to: number | null
    total: number
  }
}

export type Role =
  | 'superadmin'
  | 'guru'
  | 'wali_kelas'
  | 'waka_kurikulum'
  | 'bendahara'
  | 'siswa'
  | 'orang_tua'

export interface SelectOption {
  value: string | number
  label: string
}