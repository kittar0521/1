const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs-extra');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '8888';

// 确保数据目录存在
const DATA_DIR = path.join(__dirname, 'data');
fs.ensureDirSync(DATA_DIR);

// 确保上传目录存在
const UPLOAD_DIR = path.join(__dirname, 'uploads');
fs.ensureDirSync(UPLOAD_DIR);

// 中间件
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// 静态文件服务
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOAD_DIR));

// 配置multer用于文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'tongue-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB限制
  },
  fileFilter: function (req, file, cb) {
    // 只允许图片文件
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('只允许上传图片文件！'), false);
    }
  }
});

// 数据文件路径
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');
const RESULTS_FILE = path.join(DATA_DIR, 'results.json');

// 辅助函数：读取JSON文件
function readJsonFile(filePath, defaultValue = []) {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    }
    return defaultValue;
  } catch (error) {
    console.error(`读取文件错误 ${filePath}:`, error);
    return defaultValue;
  }
}

// 辅助函数：写入JSON文件
function writeJsonFile(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error(`写入文件错误 ${filePath}:`, error);
    return false;
  }
}

// API路由

// 获取所有提交记录
app.get('/api/submissions', (req, res) => {
  try {
    const submissions = readJsonFile(SUBMISSIONS_FILE);
    res.json({ success: true, data: submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取提交记录失败', error: error.message });
  }
});

// 获取所有结果记录
app.get('/api/results', (req, res) => {
  try {
    const results = readJsonFile(RESULTS_FILE);
    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取结果记录失败', error: error.message });
  }
});

// 提交问卷
app.post('/api/submit', upload.single('tongueImage'), (req, res) => {
  try {
    const formData = req.body;
    const submissionId = Date.now().toString(36) + Math.random().toString(36).substr(2);
    
    // 处理上传的舌头图片
    if (req.file) {
      formData.tongueImagePath = `/uploads/${req.file.filename}`;
      formData.tongueImageName = req.file.originalname;
    }
    
    // 创建提交记录
    const submission = {
      id: submissionId,
      data: formData,
      timestamp: new Date().toISOString(),
      status: 'completed'
    };
    
    // 保存提交记录
    const submissions = readJsonFile(SUBMISSIONS_FILE);
    submissions.push(submission);
    
    if (!writeJsonFile(SUBMISSIONS_FILE, submissions)) {
      return res.status(500).json({ success: false, message: '保存提交记录失败' });
    }
    
    // 生成结果记录
    const result = {
      id: submissionId,
      basicInfo: {
        name: formData.wechatName || '未填写',
        age: formData.age || 0,
        gender: formData.gender || '未填写',
        height: formData.height || 0,
        weight: formData.weight || 0,
        location: formData.location || '未填写',
        bmi: calculateBMI(formData.height, formData.weight)
      },
      formData: formData,
      timestamp: new Date().toISOString()
    };
    
    // 保存结果记录
    const results = readJsonFile(RESULTS_FILE);
    results.push(result);
    
    if (!writeJsonFile(RESULTS_FILE, results)) {
      return res.status(500).json({ success: false, message: '保存结果记录失败' });
    }
    
    res.json({ 
      success: true, 
      message: '提交成功', 
      submissionId: submissionId,
      result: result
    });
    
  } catch (error) {
    console.error('提交问卷错误:', error);
    res.status(500).json({ success: false, message: '提交失败', error: error.message });
  }
});

// 获取单个结果
app.get('/api/result/:id', (req, res) => {
  try {
    const results = readJsonFile(RESULTS_FILE);
    const result = results.find(r => r.id === req.params.id);
    
    if (!result) {
      return res.status(404).json({ success: false, message: '未找到结果记录' });
    }
    
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取结果失败', error: error.message });
  }
});

// 删除结果
app.delete('/api/result/:id', (req, res) => {
  try {
    const results = readJsonFile(RESULTS_FILE);
    const filteredResults = results.filter(r => r.id !== req.params.id);
    
    if (results.length === filteredResults.length) {
      return res.status(404).json({ success: false, message: '未找到要删除的记录' });
    }
    
    if (!writeJsonFile(RESULTS_FILE, filteredResults)) {
      return res.status(500).json({ success: false, message: '删除记录失败' });
    }
    
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除失败', error: error.message });
  }
});

// 管理员登录验证
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  
  if (password === ADMIN_PASSWORD) {
    res.json({ success: true, message: '登录成功' });
  } else {
    res.status(401).json({ success: false, message: '密码错误' });
  }
});

// 导出所有结果
app.get('/api/export/all', (req, res) => {
  try {
    const results = readJsonFile(RESULTS_FILE);
    
    if (results.length === 0) {
      return res.status(404).json({ success: false, message: '没有可导出的数据' });
    }
    
    // 生成导出内容
    let exportContent = '';
    results.forEach((result, index) => {
      exportContent += generateExportContent(result);
      if (index < results.length - 1) {
        exportContent += '\n\n' + '='.repeat(80) + '\n\n';
      }
    });
    
    // 设置响应头
    const filename = `体质单结果_${new Date().toISOString().split('T')[0]}.txt`;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
    
    res.send(exportContent);
    
  } catch (error) {
    res.status(500).json({ success: false, message: '导出失败', error: error.message });
  }
});

// 计算BMI
function calculateBMI(height, weight) {
  if (!height || !weight || height <= 0 || weight <= 0) {
    return '0.0';
  }
  const heightInM = height / 100;
  const bmi = weight / (heightInM * heightInM);
  return bmi.toFixed(1);
}

// 生成导出内容
function generateExportContent(result) {
  const fieldLabels = {
    // 基本信息
    isPregnant: '是否怀孕',
    majorDisease: '重大疾病史',
    // 症状自诉
    mainSymptom: '主要症状',
    symptomHistory: '症状历史',
    medicationDiet: '用药历史和饮食习惯',
    otherSymptoms: '其他症状',
    // 寒热情况
    afraidWind: '怕风',
    afraidCold: '怕冷',
    clothesHelpCold: '添衣缓解怕冷',
    afraidHeat: '怕热',
    limbsTemperature: '四肢温度',
    bodyFeeling: '身体感觉',
    // 其他字段...
    gynecology: '妇科情况',
    pediatric: '儿童情况',
    previousTreatment: '既往治疗'
  };
  
  let formDataContent = '';
  for (const [key, value] of Object.entries(result.formData)) {
    if (value && value.toString().trim() && fieldLabels[key]) {
      let displayValue = value;
      if (Array.isArray(value)) {
        displayValue = value.join('、');
      }
      formDataContent += `${fieldLabels[key]}：${displayValue}\n`;
    }
  }
  
  return `
体质单调查问卷结果

================================
基本信息
================================
姓名：${result.basicInfo.name}
年龄：${result.basicInfo.age}岁
性别：${result.basicInfo.gender}
身高：${result.basicInfo.height}cm
体重：${result.basicInfo.weight}kg
BMI：${result.basicInfo.bmi}
居住地：${result.basicInfo.location}

================================
详细问卷信息
================================
${formDataContent}

================================
提交信息
================================
提交时间：${new Date(result.timestamp).toLocaleString('zh-CN')}

注意：此为问卷数据收集记录。
`;
}

// 错误处理中间件
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: '文件大小超过限制（最大5MB）' });
    }
  }
  
  console.error('服务器错误:', error);
  res.status(500).json({ success: false, message: '服务器内部错误' });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ success: false, message: '接口不存在' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log('🌟 体质单问卷系统已启动！');
  console.log(`📱 访问地址: http://localhost:${PORT}`);
  console.log(`🔧 管理员密码: ${ADMIN_PASSWORD}`);
  console.log(`📊 数据存储目录: ${DATA_DIR}`);
  console.log(`📁 文件上传目录: ${UPLOAD_DIR}`);
  console.log(`🌍 环境模式: ${NODE_ENV}`);
  console.log('-'.repeat(50));
});

module.exports = app;