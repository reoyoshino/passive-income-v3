# 🚀 部署指南

## 一、当前状态

### ✅ 已完成
- [x] 所有Vue组件代码
- [x] vite.config.js配置正确
- [x] @vitejs/plugin-vue已安装
- [x] 所有法律文档已创建
- [x] 所有运营文档已创建

### ⚠️ 当前问题
- **npm缓存锁定**：需要重启电脑释放
- **内存不足**：开发服务器无法启动

---

## 二、解决方案

### 方案A：重启电脑后运行（推荐）

```powershell
# 1. 重启电脑
# 2. 打开PowerShell
# 3. 运行以下命令：

cd E:\WorkBuddy\workspace\passive-income-v3
npm run dev
```

### 方案B：直接部署到Vercel（无需本地运行）

```powershell
# 1. 安装Vercel CLI
npm install -g vercel

# 2. 登录Vercel
vercel login

# 3. 部署
cd E:\WorkBuddy\workspace\passive-income-v3
vercel --prod
```

### 方案C：使用GitHub + Vercel自动部署

1. 将代码推送到GitHub
2. 在Vercel上连接GitHub仓库
3. 自动部署

---

## 三、Vercel部署步骤

### 步骤1：准备项目

确保项目根目录有以下文件：
- `package.json` ✅
- `vite.config.js` ✅
- `index.html` ✅

### 步骤2：安装Vercel CLI

```powershell
npm install -g vercel
```

### 步骤3：登录Vercel

```powershell
vercel login
```

选择登录方式：
- GitHub（推荐）
- GitLab
- Bitbucket
- Email

### 步骤4：部署

```powershell
cd E:\WorkBuddy\workspace\passive-income-v3
vercel --prod
```

### 步骤5：获取访问链接

部署完成后，Vercel会提供一个访问链接，格式如：
- `https://passive-income-roadmap.vercel.app`

---

## 四、部署后配置

### 1. 绑定自定义域名（可选）

在Vercel控制台：
1. 进入项目设置
2. 添加自定义域名
3. 配置DNS解析

### 2. 配置环境变量（如有）

在Vercel控制台：
1. 进入项目设置 → Environment Variables
2. 添加必要的环境变量

---

## 五、部署检查清单

- [ ] 代码已推送到GitHub
- [ ] Vercel已连接GitHub仓库
- [ ] 部署成功
- [ ] 访问链接可正常打开
- [ ] 所有功能正常工作
- [ ] 法律页面可访问

---

## 六、快速部署命令

```powershell
# 一键部署（需要先登录Vercel）
cd E:\WorkBuddy\workspace\passive-income-v3 ; vercel --prod --yes
```

---

## 七、部署后下一步

1. **测试功能**：确保所有功能正常
2. **分享链接**：开始推广
3. **收集反馈**：优化产品
4. **开始运营**：建群+发布内容
