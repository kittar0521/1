// 全局变量
let currentQuestionnaireData = {};
let isAdminLoggedIn = false;
let questions = [
    {
        id: 'basic-info',
        title: '基本信息',
        fields: ['wechatName', 'age', 'gender', 'height', 'weight', 'location', 'isPregnant', 'majorDisease']
    },
    {
        id: 'symptom-report',
        title: '症状自诉',
        fields: ['mainSymptom', 'symptomHistory', 'medicationDiet', 'otherSymptoms']
    },
    {
        id: 'cold-heat',
        title: '寒热情况',
        fields: ['coldHeat']
    },
    {
        id: 'pain-fever',
        title: '疼痛发烧',
        fields: ['painFever']
    },
    {
        id: 'cough-congestion',
        title: '咳嗽鼻塞',
        fields: ['coughCongestion']
    },
    {
        id: 'sweating',
        title: '出汗情况',
        fields: ['sweating']
    },
    {
        id: 'chest-symptoms',
        title: '胸闷心悸',
        fields: ['chestSymptoms']
    },
    {
        id: 'diet-situation',
        title: '饮食情况',
        fields: ['dietSituation']
    },
    {
        id: 'bowel-urination',
        title: '二便情况',
        fields: ['bowelUrination']
    },
    {
        id: 'qi-blood-stasis',
        title: '气血淤滞',
        fields: ['qiBloodStasis', 'mentalPhysical', 'emotion', 'sleep']
    },
    {
        id: 'gynecology',
        title: '妇科情况',
        fields: ['gynecology']
    },
    {
        id: 'pediatric',
        title: '儿童情况',
        fields: ['pediatric']
    },
    {
        id: 'tongue-pulse',
        title: '舌象脉象',
        fields: ['tongueImage', 'pulse']
    },
    {
        id: 'previous-treatment',
        title: '既往治疗',
        fields: ['previousTreatment']
    }
];

// DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// 初始化应用
function initializeApp() {
    setupNavigation();
    setupFormHandlers();
    setupAdminHandlers();
    loadSavedData();
}

// 设置导航
function setupNavigation() {
    const questionnaireBtn = document.getElementById('questionnaire-btn');
    const adminBtn = document.getElementById('admin-btn');
    
    questionnaireBtn.addEventListener('click', () => showPage('questionnaire-page'));
    adminBtn.addEventListener('click', () => showPage('admin-page'));
}

// 显示页面
function showPage(pageId) {
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // 显示指定页面
    document.getElementById(pageId).classList.add('active');
    
    // 更新导航按钮状态
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    if (pageId === 'questionnaire-page') {
        document.getElementById('questionnaire-btn').classList.add('active');
    } else if (pageId === 'admin-page') {
        document.getElementById('admin-btn').classList.add('active');
    }
}

// 设置表单处理器
function setupFormHandlers() {
    const form = document.getElementById('questionnaire-form');
    const saveDraftBtn = document.getElementById('save-draft');
    
    form.addEventListener('submit', handleFormSubmit);
    saveDraftBtn.addEventListener('click', saveDraft);
    
    // 自动保存
    setInterval(autoSave, 30000); // 每30秒自动保存
}

// 处理表单提交
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(document.getElementById('questionnaire-form'));
    
    // 添加复选框数据
    const checkboxGroups = ['painType', 'sweatLocation', 'mentalPhysicalSymptoms', 'emotionSymptoms', 'sleepSymptoms'];
    checkboxGroups.forEach(groupName => {
        const checkboxes = document.querySelectorAll(`input[name="${groupName}"]:checked`);
        if (checkboxes.length > 0) {
            // 清除已有的值，避免重复
            formData.delete(groupName);
            checkboxes.forEach(cb => {
                formData.append(groupName, cb.value);
            });
        }
    });
    
    // 验证必填字段
    const requiredFields = ['wechatName', 'age', 'gender', 'height', 'weight', 'location', 'isPregnant', 'majorDisease'];
    let isValid = true;
    
    for (let field of requiredFields) {
        if (!formData.get(field) || formData.get(field).trim() === '') {
            isValid = false;
            break;
        }
    }
    
    if (!isValid) {
        showMessage('请填写所有必填字段', 'error');
        return;
    }
    
    try {
        showMessage('正在提交...', 'info');
        
        const response = await fetch('/api/submit', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage('问卷提交成功！', 'success');
            
            // 清除草稿
            localStorage.removeItem('questionnaire_draft');
            localStorage.removeItem('questionnaire_auto_draft');
            
            // 显示结果页面
            setTimeout(() => {
                showResultPage(result.result);
            }, 1500);
        } else {
            showMessage(result.message || '提交失败，请重试', 'error');
        }
        
    } catch (error) {
        console.error('提交失败:', error);
        showMessage('网络错误，请检查连接后重试', 'error');
    }
}

// 收集表单数据
function collectFormData() {
    const form = document.getElementById('questionnaire-form');
    const formData = new FormData(form);
    const data = {};
    
    // 处理普通字段
    for (let [key, value] of formData.entries()) {
        if (data[key]) {
            // 如果已经存在，转换为数组
            if (Array.isArray(data[key])) {
                data[key].push(value);
            } else {
                data[key] = [data[key], value];
            }
        } else {
            data[key] = value;
        }
    }
    
    // 处理复选框
    const checkboxGroups = ['painType', 'sweatLocation', 'mentalPhysicalSymptoms', 'emotionSymptoms', 'sleepSymptoms'];
    checkboxGroups.forEach(groupName => {
        const checkboxes = document.querySelectorAll(`input[name="${groupName}"]:checked`);
        if (checkboxes.length > 0) {
            data[groupName] = Array.from(checkboxes).map(cb => cb.value);
        }
    });
    
    // 合并脉象字段为综合描述（保持向后兼容）
    const pulseFields = {
        pulseLightTouch: '轻摸',
        pulseMediumTouch: '中按', 
        pulseHeavyTouch: '重按',
        pulseStrength: '脉力',
        pulseSpeed: '脉速',
        pulseRate: '脉率',
        pulseThickness: '脉的粗细',
        pulseRhythm: '脉律',
        pulseDifference: '左右脉差异'
    };
    
    let pulseDescription = [];
    for (const [field, label] of Object.entries(pulseFields)) {
        if (data[field] && data[field].trim()) {
            pulseDescription.push(`${label}: ${data[field]}`);
        }
    }
    
    if (pulseDescription.length > 0) {
        data.pulse = pulseDescription.join('; ');
    }
    
    // 处理文件上传
    const tongueImage = document.getElementById('tongue-image').files[0];
    if (tongueImage) {
        data.tongueImageName = tongueImage.name;
        // 在实际应用中，这里应该上传到服务器
    }
    
    return data;
}

// 验证表单
function validateForm(data) {
    const requiredFields = ['wechatName', 'age', 'gender', 'height', 'weight', 'location', 'isPregnant', 'majorDisease'];
    
    for (let field of requiredFields) {
        if (!data[field] || data[field].trim() === '') {
            return false;
        }
    }
    
    return true;
}

// 保存草稿
function saveDraft() {
    const formData = collectFormData();
    
    const draft = {
        data: formData,
        timestamp: new Date().toISOString(),
        status: 'draft'
    };
    
    localStorage.setItem('questionnaire_draft', JSON.stringify(draft));
    showMessage('草稿已保存', 'success');
}

// 自动保存
function autoSave() {
    const formData = collectFormData();
    
    // 只有在有数据时才自动保存
    if (Object.keys(formData).length > 0) {
        const draft = {
            data: formData,
            timestamp: new Date().toISOString(),
            status: 'auto_draft'
        };
        
        localStorage.setItem('questionnaire_auto_draft', JSON.stringify(draft));
    }
}

// 加载保存的数据
function loadSavedData() {
    const draft = localStorage.getItem('questionnaire_draft') || localStorage.getItem('questionnaire_auto_draft');
    
    if (draft) {
        try {
            const draftData = JSON.parse(draft);
            fillForm(draftData.data);
        } catch (error) {
            console.error('加载草稿失败:', error);
        }
    }
}

// 填充表单
function fillForm(data) {
    for (let [key, value] of Object.entries(data)) {
        const element = document.querySelector(`[name="${key}"]`);
        if (element) {
            element.value = value;
        }
    }
}

// 保存提交
function saveSubmission(submission) {
    let submissions = JSON.parse(localStorage.getItem('questionnaire_submissions') || '[]');
    submissions.push(submission);
    localStorage.setItem('questionnaire_submissions', JSON.stringify(submissions));
}

// 生成结果
function generateResult(data, submissionId) {
    const result = {
        id: submissionId,
        basicInfo: {
            name: data.wechatName,
            age: data.age,
            gender: data.gender,
            height: data.height,
            weight: data.weight,
            location: data.location,
            bmi: calculateBMI(data.height, data.weight)
        },
        formData: data, // 保存完整的表单数据
        timestamp: new Date().toISOString()
    };
    
    let results = JSON.parse(localStorage.getItem('questionnaire_results') || '[]');
    results.push(result);
    localStorage.setItem('questionnaire_results', JSON.stringify(results));
    
    return result;
}

// 计算BMI
function calculateBMI(height, weight) {
    const heightInM = height / 100;
    const bmi = weight / (heightInM * heightInM);
    return bmi.toFixed(1);
}

// 这些分析函数已删除，只保留数据收集功能

// 显示结果页面
function showResultPage(submission) {
    const results = JSON.parse(localStorage.getItem('questionnaire_results') || '[]');
    const result = results.find(r => r.id === submission.id);
    
    if (result) {
        generateResultHTML(result);
        showPage('result-page');
        setupResultHandlers(result);
    }
}

// 生成结果HTML
function generateResultHTML(result) {
    const resultContent = document.getElementById('result-content');
    
    resultContent.innerHTML = `
        <div class="result-summary">
            <h3>基本信息</h3>
            <p><strong>姓名：</strong>${result.basicInfo.name}</p>
            <p><strong>年龄：</strong>${result.basicInfo.age}岁</p>
            <p><strong>性别：</strong>${result.basicInfo.gender}</p>
            <p><strong>身高：</strong>${result.basicInfo.height}cm</p>
            <p><strong>体重：</strong>${result.basicInfo.weight}kg</p>
            <p><strong>BMI：</strong>${result.basicInfo.bmi}</p>
            <p><strong>居住地：</strong>${result.basicInfo.location}</p>
        </div>
        
        <div class="questionnaire-data">
            <h3>问卷详细信息</h3>
            ${generateFormDataHTML(result.formData)}
        </div>
        
        <div class="report-footer">
            <p><strong>提交时间：</strong>${new Date(result.timestamp).toLocaleString('zh-CN')}</p>
            <p class="note">问卷数据已成功收集保存。</p>
        </div>
    `;
}

// 生成表单数据HTML
function generateFormDataHTML(formData) {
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
        // 疼痛发烧
        headNeckPain: '头颈肩疼痛',
        bodyPain: '肋腰背腿疼痛',
        painType: '疼痛性质',
        dizziness: '头晕',
        fever: '发烧',
        afternoonFever: '下午发烧',
        legWeakness: '腿部酸软',
        // 咳嗽鼻塞
        cough: '咳嗽',
        coughStrength: '咳嗽力度',
        coughFrequency: '咳嗽频率',
        phlegmSound: '痰音',
        hasPhlegm: '有痰',
        nasalCongestion: '鼻塞',
        runnyNose: '流鼻涕',
        mucusColor: '鼻涕和痰的颜色',
        throatSwelling: '咽喉红肿',
        // 出汗情况
        spontaneousSweat: '自汗',
        easySweat: '容易出汗',
        sleepSweat: '盗汗',
        sweatAmount: '出汗量',
        sweatLocation: '出汗部位',
        // 胸闷心悸
        bitterMouth: '口苦',
        dryThroat: '咽干',
        thirsty: '口渴',
        nauseaVomit: '恶心呕吐',
        chestTightness: '胸闷',
        palpitation: '心悸',
        chestPain: '胸胁胀痛',
        badBreath: '口气',
        chestQiBlock: '胸口气顶',
        chestBurning: '胸口火烧',
        heartPain: '心口疼',
        // 饮食情况
        wantDrinkWater: '口渴想喝水',
        waterQuenchThirst: '喝水解渴',
        drinkMoreThanUsual: '比平时爱喝水',
        waterTemperaturePrefer: '喝水温度偏好',
        waterDiscomfort: '喝水不舒服',
        appetite: '食欲',
        foodTemperaturePrefer: '饮食温度偏好',
        stomachBloating: '胃胀',
        vomiting: '呕吐',
        // 其他原有字段
        bowelUrination: '二便情况',
        qiBloodStasis: '气血淤滞现象',
        mentalPhysical: '精神体力状况',
        emotion: '情绪状况',
        sleep: '睡眠情况',
        gynecology: '妇科情况',
        pediatric: '儿童情况',
        pulse: '脉象情况',
        previousTreatment: '既往治疗',
        tongueImageName: '舌头照片',
        // 二便情况分割后字段
        bowelFrequency: '大便次数',
        bowelColor: '大便颜色',
        bowelShape: '大便形状',
        bowelSticky: '大便粘马桶',
        constipation: '便秘',
        diarrhea: '腹泻',
        bowelSmell: '大便气味',
        urineColor: '小便颜色',
        urineFrequency: '小便次数',
        urineAmount: '小便量',
        urineHot: '小便发烫',
        nightUrine: '夜尿次数',
        // 气血淴滞分割后字段
        breastHyperplasia: '乳腺增生',
        lumps: '包块',
        abdominalFat: '腰腹赘肉',
        ovarianCyst: '卵巢囊肿',
        fattyLiver: '脂肪肝',
        otherMedicalIssues: '其他检查问题',
        suddenMoles: '突发的痣',
        acne: '痘痘',
        spots: '旑',
        wakeTime: '醒来时间',
        mentalPhysicalSymptoms: '精神体力症状',
        emotionSymptoms: '情绪症状',
        sleepSymptoms: '睡眠症状',
        // 妇科分割后字段
        menstrualDelay: '月经延期',
        menstrualEarly: '月经提前',
        menstrualVolume: '月经血量',
        menstrualClots: '黑血块',
        vaginalDischargeColor: '白带颜色',
        dysmenorrhea: '痛经',
        menstrualDuration: '月经天数',
        // 儿童必填分割后字段
        childAppetiteChange: '发病前后食欲变化',
        childTongueCoating: '舌苔厚度',
        childBadBreath: '口气情况',
        childStomachPress: '胃部按压',
        childStomachLump: '胃部硬块',
        childRecentFood: '最近食物',
        childHardDigest: '不容易消化的食物',
        childOvereating: '吃多吃撑',
        childStomachHot: '肚子热情况',
        childWantColdWater: '想喝凉水',
        childTeethGrinding: '磨牙',
        childSleepQuality: '睡眠情况',
        childKickBlanket: '踢被子',
        childRestlessSleep: '睡觉不安',
        // 脉象的细分字段
        pulseLightTouch: '轻摸情况',
        pulseMediumTouch: '中按情况',
        pulseHeavyTouch: '重按情况',
        pulseStrength: '脉力',
        pulseSpeed: '脉速',
        pulseRate: '脉率（次/分）',
        pulseThickness: '脉的粗细',
        pulseRhythm: '脉律',
        pulseDifference: '左右脉差异'
    };
    
    let html = '';
    for (const [key, value] of Object.entries(formData)) {
        if (value && value.toString().trim() && fieldLabels[key]) {
            let displayValue = value;
            // 如果是数组，连接显示
            if (Array.isArray(value)) {
                displayValue = value.join('、');
            }
            html += `<p><strong>${fieldLabels[key]}：</strong>${displayValue}</p>`;
        }
    }
    
    return html || '<p>暂无详细信息</p>';
}

// 设置结果处理器
function setupResultHandlers(result) {
    const downloadPdfBtn = document.getElementById('download-pdf');
    const downloadWordBtn = document.getElementById('download-word');
    const backBtn = document.getElementById('back-to-questionnaire');
    
    downloadPdfBtn.addEventListener('click', () => downloadResult(result, 'pdf'));
    downloadWordBtn.addEventListener('click', () => downloadResult(result, 'word'));
    backBtn.addEventListener('click', () => showPage('questionnaire-page'));
}

// 下载结果
function downloadResult(result, format) {
    const content = generateDownloadContent(result);
    
    if (format === 'pdf') {
        // 这里应该使用PDF生成库，如jsPDF
        downloadAsText(content, `体质单_${result.basicInfo.name}_${new Date().toISOString().split('T')[0]}.txt`);
    } else if (format === 'word') {
        // 这里应该使用Word生成库
        downloadAsText(content, `体质单_${result.basicInfo.name}_${new Date().toISOString().split('T')[0]}.txt`);
    }
}

// 生成下载内容
function generateDownloadContent(result) {
    const fieldLabels = {
        mainSymptom: '主要症状',
        symptomHistory: '症状历史',
        medicationDiet: '用药历史和饮食习惯',
        otherSymptoms: '其他症状',
        coldHeat: '寒热情况',
        painFever: '疼痛发烧情况',
        coughCongestion: '咳嗽鼻塞情况',
        sweating: '出汗情况',
        chestSymptoms: '胸闷心悸情况',
        dietSituation: '饮食情况',
        bowelUrination: '二便情况',
        qiBloodStasis: '气血淤滞现象',
        mentalPhysical: '精神体力状况',
        emotion: '情绪状况',
        sleep: '睡眠情况',
        gynecology: '妇科情况',
        pediatric: '儿童情况',
        pulse: '脉象情况',
        previousTreatment: '既往治疗',
        isPregnant: '是否怀孕',
        majorDisease: '重大疾病史'
    };
    
    let formDataContent = '';
    for (const [key, value] of Object.entries(result.formData)) {
        if (value && value.toString().trim() && fieldLabels[key]) {
            formDataContent += `${fieldLabels[key]}：${value}\n`;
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

// 下载为文本文件
function downloadAsText(content, filename) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
}

// 设置后台处理器
function setupAdminHandlers() {
    const loginForm = document.getElementById('admin-login-form');
    const logoutBtn = document.getElementById('logout-btn');
    const questionsMgmtBtn = document.getElementById('questions-mgmt-btn');
    const resultsViewBtn = document.getElementById('results-view-btn');
    const exportAllBtn = document.getElementById('export-all');
    
    loginForm.addEventListener('submit', handleAdminLogin);
    logoutBtn.addEventListener('click', handleAdminLogout);
    questionsMgmtBtn.addEventListener('click', () => showAdminSection('questions-management'));
    resultsViewBtn.addEventListener('click', () => showAdminSection('results-view'));
    exportAllBtn.addEventListener('click', exportAllResults);
    
    // 初始化后台页面
    loadQuestionsManagement();
    loadResultsView();
}

// 处理管理员登录
async function handleAdminLogin(e) {
    e.preventDefault();
    
    const password = document.getElementById('admin-password').value;
    
    try {
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ password })
        });
        
        const result = await response.json();
        
        if (result.success) {
            isAdminLoggedIn = true;
            document.getElementById('admin-login').style.display = 'none';
            document.getElementById('admin-dashboard').style.display = 'block';
            showMessage('登录成功', 'success');
            
            // 加载管理数据
            loadQuestionsManagement();
            loadResultsView();
        } else {
            showMessage(result.message || '密码错误', 'error');
        }
    } catch (error) {
        console.error('登录错误:', error);
        showMessage('网络错误，请重试', 'error');
    }
}

// 处理管理员登出
function handleAdminLogout() {
    isAdminLoggedIn = false;
    document.getElementById('admin-login').style.display = 'block';
    document.getElementById('admin-dashboard').style.display = 'none';
    document.getElementById('admin-password').value = '';
    showMessage('已退出登录', 'success');
}

// 显示后台管理区域
function showAdminSection(sectionId) {
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    
    document.querySelectorAll('.admin-nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    if (sectionId === 'questions-management') {
        document.getElementById('questions-mgmt-btn').classList.add('active');
    } else if (sectionId === 'results-view') {
        document.getElementById('results-view-btn').classList.add('active');
    }
}

// 加载问题管理
function loadQuestionsManagement() {
    const questionsList = document.querySelector('.questions-list');
    
    questionsList.innerHTML = questions.map(question => `
        <div class="question-item">
            <h4>${question.title}</h4>
            <p>字段数量: ${question.fields.length}</p>
            <div class="item-actions">
                <button class="btn-small btn-edit" onclick="editQuestion('${question.id}')">编辑</button>
                <button class="btn-small btn-delete" onclick="deleteQuestion('${question.id}')">删除</button>
            </div>
        </div>
    `).join('');
}

// 加载结果查看
async function loadResultsView() {
    try {
        const response = await fetch('/api/results');
        const result = await response.json();
        
        if (result.success) {
            const results = result.data;
            const resultsList = document.querySelector('.results-list');
            
            if (results.length === 0) {
                resultsList.innerHTML = '<p>暂无结果记录</p>';
                return;
            }
            
            resultsList.innerHTML = results.map(result => `
                <div class="result-item">
                    <h4>${result.basicInfo.name} - ${result.basicInfo.gender} - ${result.basicInfo.age}岁</h4>
                    <p>提交时间: ${new Date(result.timestamp).toLocaleString('zh-CN')}</p>
                    <p>居住地: ${result.basicInfo.location}</p>
                    <div class="item-actions">
                        <button class="btn-small btn-view" onclick="viewResult('${result.id}')">查看</button>
                        <button class="btn-small btn-export" onclick="exportResult('${result.id}')">导出</button>
                        <button class="btn-small btn-delete" onclick="deleteResult('${result.id}')">删除</button>
                    </div>
                </div>
            `).join('');
        } else {
            console.error('加载结果失败:', result.message);
        }
    } catch (error) {
        console.error('加载结果错误:', error);
    }
}

// 编辑问题
function editQuestion(questionId) {
    const question = questions.find(q => q.id === questionId);
    if (question) {
        const newTitle = prompt('请输入新的问题标题:', question.title);
        if (newTitle && newTitle.trim()) {
            question.title = newTitle.trim();
            loadQuestionsManagement();
            showMessage('问题已更新', 'success');
        }
    }
}

// 删除问题
function deleteQuestion(questionId) {
    if (confirm('确定要删除这个问题吗？')) {
        questions = questions.filter(q => q.id !== questionId);
        loadQuestionsManagement();
        showMessage('问题已删除', 'success');
    }
}

// 查看结果
async function viewResult(resultId) {
    try {
        const response = await fetch(`/api/result/${resultId}`);
        const result = await response.json();
        
        if (result.success) {
            generateResultHTML(result.data);
            showPage('result-page');
            setupResultHandlers(result.data);
        } else {
            showMessage(result.message || '查看结果失败', 'error');
        }
    } catch (error) {
        console.error('查看结果错误:', error);
        showMessage('网络错误', 'error');
    }
}

// 导出结果
function exportResult(resultId) {
    const results = JSON.parse(localStorage.getItem('questionnaire_results') || '[]');
    const result = results.find(r => r.id === resultId);
    
    if (result) {
        downloadResult(result, 'pdf');
    }
}

// 删除结果
async function deleteResult(resultId) {
    if (!confirm('确定要删除这个结果吗？')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/result/${resultId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage('结果已删除', 'success');
            loadResultsView(); // 重新加载结果列表
        } else {
            showMessage(result.message || '删除失败', 'error');
        }
    } catch (error) {
        console.error('删除结果错误:', error);
        showMessage('网络错误', 'error');
    }
}

// 导出所有结果
async function exportAllResults() {
    try {
        const response = await fetch('/api/export/all');
        
        if (response.ok) {
            // 获取文件名
            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = '体质单结果.txt';
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="(.+)"/); 
                if (filenameMatch) {
                    filename = decodeURIComponent(filenameMatch[1]);
                }
            }
            
            // 下载文件
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();
            window.URL.revokeObjectURL(url);
            
            showMessage('结果已导出', 'success');
        } else {
            const errorResult = await response.json();
            showMessage(errorResult.message || '导出失败', 'error');
        }
    } catch (error) {
        console.error('导出错误:', error);
        showMessage('网络错误', 'error');
    }
}

// 显示消息
function showMessage(message, type = 'success') {
    // 移除已存在的消息
    const existingMessage = document.querySelector('.success-message, .error-message, .info-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // 创建新消息
    const messageDiv = document.createElement('div');
    let className = 'success-message';
    if (type === 'error') {
        className = 'error-message';
    } else if (type === 'info') {
        className = 'info-message';
    }
    messageDiv.className = className;
    messageDiv.textContent = message;
    
    // 插入到页面顶部
    const container = document.querySelector('.container');
    container.insertBefore(messageDiv, container.firstChild);
    
    // 3秒后自动移除
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 3000);
}

// 生成唯一ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 搜索和筛选功能
document.addEventListener('DOMContentLoaded', function() {
    const dateFilter = document.getElementById('date-filter');
    const nameFilter = document.getElementById('name-filter');
    
    if (dateFilter) {
        dateFilter.addEventListener('change', filterResults);
    }
    
    if (nameFilter) {
        nameFilter.addEventListener('input', filterResults);
    }
});

function filterResults() {
    const dateFilter = document.getElementById('date-filter').value;
    const nameFilter = document.getElementById('name-filter').value.toLowerCase();
    
    const results = JSON.parse(localStorage.getItem('questionnaire_results') || '[]');
    let filteredResults = results;
    
    if (dateFilter) {
        filteredResults = filteredResults.filter(result => {
            const resultDate = new Date(result.timestamp).toISOString().split('T')[0];
            return resultDate === dateFilter;
        });
    }
    
    if (nameFilter) {
        filteredResults = filteredResults.filter(result => {
            return result.basicInfo.name.toLowerCase().includes(nameFilter);
        });
    }
    
    const resultsList = document.querySelector('.results-list');
    resultsList.innerHTML = filteredResults.map(result => `
        <div class="result-item">
            <h4>${result.basicInfo.name} - ${result.basicInfo.gender} - ${result.basicInfo.age}岁</h4>
            <p>提交时间: ${new Date(result.timestamp).toLocaleString('zh-CN')}</p>
            <p>居住地: ${result.basicInfo.location}</p>
            <div class="item-actions">
                <button class="btn-small btn-view" onclick="viewResult('${result.id}')">查看</button>
                <button class="btn-small btn-export" onclick="exportResult('${result.id}')">导出</button>
                <button class="btn-small btn-delete" onclick="deleteResult('${result.id}')">删除</button>
            </div>
        </div>
    `).join('');
}