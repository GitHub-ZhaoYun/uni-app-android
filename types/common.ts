/**
 * 跨模块复用的基础形状；具体业务实体在 types/modules 下按域拆分。
 */

export type EntityId = number | string

/** 通用分页查询（字段名与后端对齐时再改） */
export interface PageQuery {
  page?: number
  pageSize?: number
}

/** 通用分页列表体 */
export interface PageResult<T> {
  list: T[]
  total: number
}
