# 体质单 - 中医体质调查问卷系统

一个基于Node.js + Express的中医体质调查问卷系统，专为Vercel部署优化。

## 🚀 Vercel一键部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/你的用户名/constitution-questionnaire)

## ✨ 功能特点

- 📋 完整的中医体质调查问卷
- 🖼️ 舌头照片上传功能
- 📊 数据自动收集和导出
- 🔐 后台管理系统（密码：8888）
- 📱 响应式设计，支持移动端
- 🌍 一键部署到Vercel

## 📁 项目结构

```
constitution-questionnaire-deploy/
├── public/           # 前端文件
│   ├── index.html   # 主页面
│   ├── styles.css   # 样式文件
│   └── script.js    # 前端逻辑
├── server.js        # Express服务器
├── package.json     # 项目配置
├── vercel.json      # Vercel部署配置
├── .gitignore       # Git忽略文件
└── README.md        # 项目说明
```

## 🔧 Vercel部署步骤

### 1. 上传到GitHub

```bash
# 在项目目录下执行
git init
git add .
git commit -m "Initial commit"

# 在GitHub创建新仓库后（仓库名建议：constitution-questionnaire）
git remote add origin https://github.com/你的用户名/constitution-questionnaire.git
git branch -M main
git push -u origin main
```

### 2. Vercel部署

1. 访问 [vercel.com](https://vercel.com)
2. 使用GitHub账号登录
3. 点击 "New Project"
4. 选择你的GitHub仓库
5. 点击 "Deploy"

### 3. 设置环境变量（可选）

在Vercel项目设置中添加：
- `ADMIN_PASSWORD` = 你的管理员密码（默认：8888）

### 4. 访问网站

部署完成后，Vercel会提供一个域名，例如：
`https://your-project-name.vercel.app`

## 📊 使用说明

1. **填写问卷**：访问主页面填写详细的体质调查问卷
2. **上传舌照**：支持舌头照片上传功能
3. **查看结果**：问卷提交后自动生成结果报告
4. **后台管理**：使用密码进入后台查看所有提交记录
5. **导出数据**：支持单个和批量导出功能

## ⚙️ 技术栈

- **前端**：HTML5 + CSS3 + JavaScript
- **后端**：Node.js + Express
- **部署**：Vercel Serverless Functions
- **存储**：Vercel KV Database（自动配置）

## 🔒 安全说明

- 默认管理员密码为 `8888`
- 建议在Vercel环境变量中设置自定义密码
- 所有文件上传都有类型和大小限制
- 数据存储在Vercel平台，安全可靠

## 📞 技术支持

如遇问题，请检查：
1. Node.js版本 >= 14.0.0
2. 所有必需文件是否上传
3. Vercel部署日志是否有错误

## 📄 开源协议

MIT License