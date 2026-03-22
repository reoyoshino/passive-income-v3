/**
 * 数据管理模块 - 负责数据导出、导入、备份、加密和版本迁移
 * @version 1.0.0
 */

import CryptoJS from 'crypto-js'

// ============ 常量定义 ============
const DATA_SCHEMA_VERSION = '4.0.0'
const ENCRYPTION_PREFIX = 'ENC:'
const BACKUP_KEY_PREFIX = 'pi_backup_'
const CHANGE_LOG_KEY = 'pi_change_log'

// 数据schema定义（用于校验）
const DATA_SCHEMA = {
  version: { type: 'string', required: true },
  exportDate: { type: ['string', 'null'], required: false },
  learningProgress: {
    type: 'object',
    required: true,
    properties: {
      completedSkills: { type: 'array', required: true },
      completedKnowledge: { type: 'array', required: true },
      streak: { type: 'number', required: true },
      lastCheckin: { type: ['string', 'null'], required: true },
      learningDays: { type: 'number', required: true },
    }
  },
  incomeData: {
    type: 'object',
    required: true,
    properties: {
      monthly: { type: 'object', required: true },
      total: { type: 'number', required: true },
    }
  },
  notes: { type: 'array', required: true },
  milestones: {
    type: 'object',
    required: true,
    properties: {
      completed: { type: 'array', required: true },
      achievements: { type: 'object', required: true },
    }
  },
  history: { type: 'array', required: true },
  reminders: {
    type: 'object',
    required: true,
    properties: {
      checkin: { type: 'boolean', required: true },
      learning: { type: 'boolean', required: true },
      income: { type: 'boolean', required: true },
    }
  },
  netWorth: {
    type: 'object',
    required: true,
    properties: {
      stocks: { type: 'number', required: true },
      realEstate: { type: 'number', required: true },
      cash: { type: 'number', required: true },
      debt: { type: 'number', required: true },
      targetIncome: { type: 'number', required: true },
      expectedReturn: { type: 'number', required: true },
    }
  },
  weeklyActions: { type: 'array', required: true },
  stocks: {
    type: 'object',
    required: true,
    properties: {
      portfolio: { type: 'array', required: true },
      watchlist: { type: 'array', required: true },
    }
  },
  settings: {
    type: 'object',
    required: true,
    properties: {
      theme: { type: 'string', required: true },
      language: { type: 'string', required: true },
    }
  },
}

// ============ 类型检查工具 ============
const checkType = (value, expectedType) => {
  if (Array.isArray(expectedType)) {
    return expectedType.some(type => checkType(value, type))
  }
  if (expectedType === 'array') return Array.isArray(value)
  if (expectedType === 'null') return value === null
  return typeof value === expectedType
}

// ============ 数据校验 ============
export const validateData = (data, schema = DATA_SCHEMA, path = '') => {
  const errors = []
  
  for (const [key, config] of Object.entries(schema)) {
    const currentPath = path ? `${path}.${key}` : key
    const value = data?.[key]
    
    // 检查必填字段
    if (config.required && (value === undefined || value === null)) {
      errors.push({ path: currentPath, message: `必填字段缺失: ${key}` })
      continue
    }
    
    // 如果值为空且非必填，跳过
    if (value === undefined || value === null) continue
    
    // 检查类型
    if (config.type && !checkType(value, config.type)) {
      errors.push({ 
        path: currentPath, 
        message: `类型错误: ${key} 应为 ${config.type}, 实际为 ${typeof value}` 
      })
      continue
    }
    
    // 递归检查对象属性
    if (config.properties && typeof value === 'object') {
      const nestedErrors = validateData(value, config.properties, currentPath)
      errors.push(...nestedErrors)
    }
  }
  
  return errors
}

// ============ 版本比较 ============
const compareVersions = (v1, v2) => {
  const parts1 = v1.split('.').map(Number)
  const parts2 = v2.split('.').map(Number)
  
  for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
    const p1 = parts1[i] || 0
    const p2 = parts2[i] || 0
    if (p1 > p2) return 1
    if (p1 < p2) return -1
  }
  return 0
}

// ============ 版本迁移 ============
const MIGRATIONS = {
  // 从 3.x 迁移到 4.0.0
  '3.x': (data) => {
    return {
      ...data,
      version: '4.0.0',
      stocks: data.stocks || { portfolio: [], watchlist: [] },
      settings: data.settings || { theme: 'dark', language: 'zh-CN' },
      learningProgress: {
        ...data.learningProgress,
        completedKnowledge: data.learningProgress?.completedKnowledge || [],
      }
    }
  },
  // 从 4.0.0 迁移到 4.0.1 (添加新字段示例)
  '4.0.0': (data) => {
    return {
      ...data,
      version: '4.0.1',
      // 添加新字段的默认值
      _meta: {
        migratedAt: new Date().toISOString(),
        originalVersion: data.version,
      }
    }
  }
}

/**
 * 执行数据版本迁移
 * @param {Object} data - 原始数据
 * @returns {Object} - 迁移后的数据
 */
export const migrateData = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('无效的数据格式')
  }
  
  let currentVersion = data.version || '3.x'
  let migratedData = { ...data }
  const migrationPath = []
  
  // 按版本顺序执行迁移
  const versions = Object.keys(MIGRATIONS).sort((a, b) => compareVersions(a, b))
  
  for (const version of versions) {
    if (compareVersions(currentVersion, version) < 0) {
      migratedData = MIGRATIONS[version](migratedData)
      migrationPath.push(`${currentVersion} -> ${migratedData.version}`)
      currentVersion = migratedData.version
    }
  }
  
  return {
    data: migratedData,
    migrated: migrationPath.length > 0,
    migrationPath,
    currentVersion: migratedData.version
  }
}

// ============ 加密/解密 ============
/**
 * 加密数据
 * @param {Object} data - 要加密的数据
 * @param {string} password - 加密密码
 * @returns {string} - 加密后的字符串
 */
export const encryptData = (data, password) => {
  if (!password || password.length < 6) {
    throw new Error('密码长度至少为6位')
  }
  
  const jsonStr = JSON.stringify(data)
  const encrypted = CryptoJS.AES.encrypt(jsonStr, password, {
    mode: CryptoJS.mode.GCM,
    padding: CryptoJS.pad.Pkcs7,
    iv: CryptoJS.lib.WordArray.random(16),
  })
  
  return ENCRYPTION_PREFIX + encrypted.toString()
}

/**
 * 解密数据
 * @param {string} encryptedStr - 加密字符串
 * @param {string} password - 解密密码
 * @returns {Object} - 解密后的数据
 */
export const decryptData = (encryptedStr, password) => {
  if (!encryptedStr.startsWith(ENCRYPTION_PREFIX)) {
    throw new Error('无效的加密格式')
  }
  
  const ciphertext = encryptedStr.slice(ENCRYPTION_PREFIX.length)
  
  try {
    const decrypted = CryptoJS.AES.decrypt(ciphertext, password)
    const jsonStr = decrypted.toString(CryptoJS.enc.Utf8)
    
    if (!jsonStr) {
      throw new Error('解密失败，密码可能不正确')
    }
    
    return JSON.parse(jsonStr)
  } catch (error) {
    throw new Error('解密失败：' + (error.message || '密码错误'))
  }
}

// ============ 增量备份 ============
/**
 * 获取变更日志
 * @returns {Array} - 变更记录数组
 */
const getChangeLog = () => {
  try {
    const log = localStorage.getItem(CHANGE_LOG_KEY)
    return log ? JSON.parse(log) : []
  } catch {
    return []
  }
}

/**
 * 保存变更日志
 * @param {Array} log - 变更记录数组
 */
const saveChangeLog = (log) => {
  // 只保留最近1000条变更记录
  const trimmedLog = log.slice(-1000)
  localStorage.setItem(CHANGE_LOG_KEY, JSON.stringify(trimmedLog))
}

/**
 * 记录数据变更
 * @param {string} path - 变更路径
 * @param {*} oldValue - 旧值
 * @param {*} newValue - 新值
 */
export const recordChange = (path, oldValue, newValue) => {
  const log = getChangeLog()
  log.push({
    timestamp: Date.now(),
    path,
    oldValue: JSON.parse(JSON.stringify(oldValue)), // 深拷贝
    newValue: JSON.parse(JSON.stringify(newValue)),
  })
  saveChangeLog(log)
}

/**
 * 创建增量备份
 * @param {Object} currentData - 当前完整数据
 * @returns {Object} - 增量备份数据
 */
export const createIncrementalBackup = (currentData) => {
  const changeLog = getChangeLog()
  const lastBackupTime = localStorage.getItem('pi_last_backup_time')
  const lastBackupTimestamp = lastBackupTime ? parseInt(lastBackupTime) : 0
  
  // 获取自上次备份以来的变更
  const recentChanges = changeLog.filter(
    change => change.timestamp > lastBackupTimestamp
  )
  
  if (recentChanges.length === 0) {
    return null // 无变更，无需备份
  }
  
  // 构建增量备份
  const incrementalBackup = {
    type: 'incremental',
    schemaVersion: DATA_SCHEMA_VERSION,
    backupDate: new Date().toISOString(),
    baseVersion: lastBackupTime || 'initial',
    changes: recentChanges,
    // 包含变更涉及路径的当前值（用于恢复）
    currentValues: extractChangedValues(currentData, recentChanges),
  }
  
  return incrementalBackup
}

/**
 * 提取变更路径的当前值
 * @param {Object} data - 完整数据
 * @param {Array} changes - 变更记录
 * @returns {Object} - 变更路径的当前值
 */
const extractChangedValues = (data, changes) => {
  const values = {}
  const paths = new Set(changes.map(c => c.path))
  
  for (const path of paths) {
    values[path] = getValueByPath(data, path)
  }
  
  return values
}

/**
 * 根据路径获取值
 * @param {Object} obj - 对象
 * @param {string} path - 路径（如 'a.b.c'）
 * @returns {*} - 路径对应的值
 */
const getValueByPath = (obj, path) => {
  const parts = path.split('.')
  let current = obj
  
  for (const part of parts) {
    if (current === null || current === undefined) return undefined
    current = current[part]
  }
  
  return current
}

/**
 * 应用增量备份
 * @param {Object} baseData - 基础数据
 * @param {Object} incrementalBackup - 增量备份
 * @returns {Object} - 恢复后的数据
 */
export const applyIncrementalBackup = (baseData, incrementalBackup) => {
  if (incrementalBackup.type !== 'incremental') {
    throw new Error('无效的增量备份格式')
  }
  
  const restoredData = JSON.parse(JSON.stringify(baseData))
  
  // 应用当前值（最新的状态）
  for (const [path, value] of Object.entries(incrementalBackup.currentValues)) {
    setValueByPath(restoredData, path, value)
  }
  
  return restoredData
}

/**
 * 根据路径设置值
 * @param {Object} obj - 对象
 * @param {string} path - 路径
 * @param {*} value - 值
 */
const setValueByPath = (obj, path, value) => {
  const parts = path.split('.')
  let current = obj
  
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i]
    if (!(part in current)) {
      current[part] = {}
    }
    current = current[part]
  }
  
  current[parts[parts.length - 1]] = value
}

/**
 * 保存完整备份（包括增量信息）
 * @param {Object} data - 完整数据
 */
export const saveFullBackup = (data) => {
  const backup = {
    type: 'full',
    schemaVersion: DATA_SCHEMA_VERSION,
    backupDate: new Date().toISOString(),
    data: JSON.parse(JSON.stringify(data)),
    changeLog: getChangeLog(),
  }
  
  const backupKey = `${BACKUP_KEY_PREFIX}${Date.now()}`
  localStorage.setItem(backupKey, JSON.stringify(backup))
  localStorage.setItem('pi_last_backup_time', Date.now().toString())
  
  // 清理旧备份（保留最近10个）
  cleanupOldBackups()
  
  return backupKey
}

/**
 * 清理旧备份
 */
const cleanupOldBackups = () => {
  const backupKeys = Object.keys(localStorage)
    .filter(key => key.startsWith(BACKUP_KEY_PREFIX))
    .sort()
  
  // 保留最近10个备份
  if (backupKeys.length > 10) {
    const keysToRemove = backupKeys.slice(0, backupKeys.length - 10)
    keysToRemove.forEach(key => localStorage.removeItem(key))
  }
}

/**
 * 获取所有备份列表
 * @returns {Array} - 备份列表
 */
export const getBackupList = () => {
  return Object.keys(localStorage)
    .filter(key => key.startsWith(BACKUP_KEY_PREFIX))
    .map(key => {
      try {
        const backup = JSON.parse(localStorage.getItem(key))
        return {
          key,
          type: backup.type,
          date: backup.backupDate,
          schemaVersion: backup.schemaVersion,
        }
      } catch {
        return null
      }
    })
    .filter(Boolean)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
}

/**
 * 恢复备份
 * @param {string} backupKey - 备份键名
 * @returns {Object} - 恢复的数据
 */
export const restoreBackup = (backupKey) => {
  const backupStr = localStorage.getItem(backupKey)
  if (!backupStr) {
    throw new Error('备份不存在')
  }
  
  const backup = JSON.parse(backupStr)
  
  if (backup.type === 'full') {
    return backup.data
  } else if (backup.type === 'incremental') {
    // 需要基础数据来应用增量备份
    throw new Error('增量备份需要基础数据，请使用 applyIncrementalBackup')
  }
  
  throw new Error('未知的备份类型')
}

// ============ 导出/导入 ============
/**
 * 导出数据（增强版）
 * @param {Object} data - 原始数据
 * @param {Object} options - 选项
 * @returns {Object} - 导出的数据包
 */
export const exportDataPackage = (data, options = {}) => {
  const { encrypted = false, password = null, includeHistory = true } = options
  
  // 基础导出数据
  let exportData = {
    ...data,
    version: DATA_SCHEMA_VERSION,
    exportDate: new Date().toISOString(),
    exportMeta: {
      schemaVersion: DATA_SCHEMA_VERSION,
      exportedBy: 'passive-income-tracker',
      includeHistory,
    }
  }
  
  // 如果不包含历史记录，则移除
  if (!includeHistory) {
    delete exportData.history
  }
  
  // 加密处理
  if (encrypted && password) {
    const encryptedStr = encryptData(exportData, password)
    return {
      type: 'encrypted',
      version: DATA_SCHEMA_VERSION,
      exportDate: exportData.exportDate,
      data: encryptedStr,
    }
  }
  
  return exportData
}

/**
 * 导入数据（增强版）
 * @param {Object|string} importData - 导入的数据
 * @param {Object} options - 选项
 * @returns {Object} - 导入结果
 */
export const importDataPackage = (importData, options = {}) => {
  const { password = null, allowRollback = true } = options
  
  let data = importData
  let wasEncrypted = false
  
  // 处理加密数据
  if (typeof importData === 'object' && importData.type === 'encrypted') {
    if (!password) {
      throw new Error('此数据已加密，需要提供密码')
    }
    data = decryptData(importData.data, password)
    wasEncrypted = true
  }
  
  // 验证数据格式
  const validationErrors = validateData(data)
  if (validationErrors.length > 0) {
    throw new Error(
      '数据验证失败:\n' + 
      validationErrors.map(e => `- ${e.path}: ${e.message}`).join('\n')
    )
  }
  
  // 版本迁移
  const migrationResult = migrateData(data)
  
  return {
    success: true,
    data: migrationResult.data,
    wasEncrypted,
    migrated: migrationResult.migrated,
    migrationPath: migrationResult.migrationPath,
    validationErrors,
    allowRollback,
  }
}

// ============ 回滚机制 ============
let rollbackData = null

/**
 * 保存回滚点
 * @param {Object} currentData - 当前数据
 */
export const saveRollbackPoint = (currentData) => {
  rollbackData = JSON.parse(JSON.stringify(currentData))
  sessionStorage.setItem('pi_rollback_data', JSON.stringify({
    timestamp: Date.now(),
    data: rollbackData,
  }))
}

/**
 * 获取回滚数据
 * @returns {Object|null} - 回滚数据
 */
export const getRollbackData = () => {
  if (rollbackData) return rollbackData
  
  const saved = sessionStorage.getItem('pi_rollback_data')
  if (saved) {
    const parsed = JSON.parse(saved)
    // 回滚数据有效期：30分钟
    if (Date.now() - parsed.timestamp < 30 * 60 * 1000) {
      return parsed.data
    }
  }
  return null
}

/**
 * 清除回滚点
 */
export const clearRollbackPoint = () => {
  rollbackData = null
  sessionStorage.removeItem('pi_rollback_data')
}

/**
 * 执行回滚
 * @returns {Object|null} - 回滚的数据
 */
export const performRollback = () => {
  const data = getRollbackData()
  if (data) {
    clearRollbackPoint()
    return data
  }
  return null
}

// ============ 默认导出 ============
export default {
  validateData,
  migrateData,
  encryptData,
  decryptData,
  recordChange,
  createIncrementalBackup,
  applyIncrementalBackup,
  saveFullBackup,
  getBackupList,
  restoreBackup,
  exportDataPackage,
  importDataPackage,
  saveRollbackPoint,
  getRollbackData,
  clearRollbackPoint,
  performRollback,
  DATA_SCHEMA_VERSION,
  DATA_SCHEMA,
}
