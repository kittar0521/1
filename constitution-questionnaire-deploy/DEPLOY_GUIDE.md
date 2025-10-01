# 🚀 Vercel部署指南

## 📁 文件准备 ✅

您桌面上的 `constitution-questionnaire-deploy` 文件夹已包含所有必要文件：

```
constitution-questionnaire-deploy/ (总共8个文件)
├── public/
│   ├── index.html     # 问卷主页面
│   ├── script.js      # 前端逻辑  
│   └── styles.css     # 样式文件
├── server.js          # 服务器代码
├── package.json       # 项目配置
├── vercel.json        # Vercel部署配置
├── .gitignore         # Git忽略文件
└── README.md          # 项目说明
```

## 🛠️ 部署步骤

### 第一步：上传到GitHub

1. **在GitHub创建新仓库**
   - 访问 https://github.com/new
   - 仓库名：`constitution-questionnaire`
   - 设置为公开（Public）
   - 不要勾选任何初始化选项
   - 点击 "Create repository"

2. **上传代码**
   打开终端，进入桌面文件夹：
   ```bash
   cd ~/Desktop/constitution-questionnaire-deploy
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/你的用户名/constitution-questionnaire.git
   git push -u origin main
   ```

### 第二步：Vercel部署

1. **注册Vercel**
   - 访问 https://vercel.com
   - 点击 "Sign Up"
   - 选择 "Continue with GitHub"

2. **导入项目**
   - 登录后点击 "New Project"
   - 找到 `constitution-questionnaire` 仓库
   - 点击 "Import"

3. **配置部署**
   - Project Name: `constitution-questionnaire`
   - Framework Preset: `Other`
   - Root Directory: `./`
   - 点击 "Deploy"

4. **设置环境变量（可选）**
   - 在项目设置中点击 "Environment Variables"
   - 添加：`ADMIN_PASSWORD` = `你的密码`
   - 不设置则默认为 8888

### 第三步：访问网站

部署完成后，您将获得：
- 🌐 网站地址：`https://你的项目名.vercel.app`
- 🔐 管理员密码：8888（或您自定义的密码）

## ✅ 验证部署

访问您的网站检查：
- ✅ 问卷页面正常显示
- ✅ 可以填写和提交问卷
- ✅ 后台管理可以正常登录
- ✅ 文件上传功能正常

## 🔧 故障排除

**如果部署失败：**
1. 检查 GitHub 仓库是否包含所有8个文件
2. 确认 `vercel.json` 配置正确
3. 查看 Vercel 部署日志错误信息

**如果网站无法访问：**
1. 等待2-3分钟，部署需要时间
2. 清除浏览器缓存
3. 检查域名是否正确

## 🎉 部署成功！

恭喜！您的体质单问卷系统现在已经部署到全球CDN，任何人都可以通过域名访问了！

## 📞 需要帮助？

如果遇到问题，请提供：
- Vercel部署链接
- 错误信息截图
- 具体错误描述