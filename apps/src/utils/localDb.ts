/**
 * 业务说明：Tauri 线本地 SQLite 薄封装（客户端 A 线）
 * - 底层经 @tauri-apps/plugin-sql（Rust 侧 tauri-plugin-sql + rusqlite），数据落 app_data_dir/coding-kit.db
 * - 仅在 Tauri 宿主内可用（非 Tauri 环境调用直接抛错）
 */
import Database from '@tauri-apps/plugin-sql'

let db: Database | null = null

function getDb(): Database {
  if (!db) db = new Database('sqlite:coding-kit.db')
  return db
}

/** 查询（SELECT），返回行数组 */
export function localDbQuery<T extends Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  return getDb().select<T[]>(sql, params)
}

/** 写入（INSERT/UPDATE/DELETE），返回影响信息 */
export function localDbExecute(sql: string, params: unknown[] = []): Promise<{ rowsAffected: number }> {
  return getDb().execute(sql, params)
}
