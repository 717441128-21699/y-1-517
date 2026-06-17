import type {
  User,
  Enterprise,
  MonitorData,
  Warning,
  WorkOrder,
  EnforcementTeam,
  MaintenanceTask,
  MaintenanceTeam,
  ViolationRecord,
  RectificationReport,
  EnforcementTrajectory
} from '@/types'

export const mockUsers: User[] = [
  {
    id: 'admin001',
    username: 'admin',
    realName: '系统管理员',
    role: 'admin',
    avatar: '',
    phone: '13800000000',
    email: 'admin@epb.gov.cn',
    department: '信息中心'
  },
  {
    id: 'leader001',
    username: 'leader',
    realName: '张局长',
    role: 'leader',
    avatar: '',
    phone: '13800000001',
    email: 'leader@epb.gov.cn',
    department: '局领导'
  },
  {
    id: 'inspector001',
    username: 'inspector1',
    realName: '李执法',
    role: 'inspector',
    avatar: '',
    phone: '13800000010',
    email: 'li@epb.gov.cn',
    department: '执法一大队',
    region: '东城区',
    skills: ['废水监测', '废气监测', '危险废物'],
    taskCount: 2
  },
  {
    id: 'inspector002',
    username: 'inspector2',
    realName: '王执法',
    role: 'inspector',
    avatar: '',
    phone: '13800000011',
    email: 'wang@epb.gov.cn',
    department: '执法一大队',
    region: '东城区',
    skills: ['废气监测', '大气污染'],
    taskCount: 1
  },
  {
    id: 'inspector003',
    username: 'inspector3',
    realName: '赵执法',
    role: 'inspector',
    avatar: '',
    phone: '13800000012',
    email: 'zhao@epb.gov.cn',
    department: '执法二大队',
    region: '西城区',
    skills: ['废水监测', '污水处理'],
    taskCount: 0
  },
  {
    id: 'enterprise001',
    username: 'enterprise1',
    realName: '华星化工环保负责人',
    role: 'enterprise',
    phone: '13900000001',
    department: '华星化工有限公司'
  },
  {
    id: 'maintenance001',
    username: 'maint1',
    realName: '陈工',
    role: 'maintenance',
    phone: '13700000001',
    department: '运维一班'
  }
]

export const mockEnterprises: Enterprise[] = [
  {
    id: 'ent001',
    name: '华星化工有限公司',
    industry: '化工',
    region: '东城区',
    address: '东城区工业大道88号',
    contact: '王经理',
    phone: '13900000001',
    longitude: 116.427,
    latitude: 39.938,
    status: 'violation',
    monitorDevices: [],
    violationRecords: []
  },
  {
    id: 'ent002',
    name: '盛达钢铁集团',
    industry: '钢铁',
    region: '西城区',
    address: '西城区钢材路168号',
    contact: '刘总',
    phone: '13900000002',
    longitude: 116.345,
    latitude: 39.915,
    status: 'warning',
    monitorDevices: [],
    violationRecords: []
  },
  {
    id: 'ent003',
    name: '金源造纸厂',
    industry: '造纸',
    region: '南城区',
    address: '南城区造纸工业区12号',
    contact: '张厂长',
    phone: '13900000003',
    longitude: 116.397,
    latitude: 39.856,
    status: 'normal',
    monitorDevices: [],
    violationRecords: []
  },
  {
    id: 'ent004',
    name: '恒通电力有限公司',
    industry: '电力',
    region: '北城区',
    address: '北城区电厂路1号',
    contact: '李主任',
    phone: '13900000004',
    longitude: 116.456,
    latitude: 39.978,
    status: 'rectification',
    monitorDevices: [],
    violationRecords: []
  },
  {
    id: 'ent005',
    name: '鑫隆印染厂',
    industry: '印染',
    region: '东城区',
    address: '东城区印染街56号',
    contact: '陈经理',
    phone: '13900000005',
    longitude: 116.412,
    latitude: 39.925,
    status: 'normal',
    monitorDevices: [],
    violationRecords: []
  },
  {
    id: 'ent006',
    name: '建安水泥厂',
    industry: '建材',
    region: '西城区',
    address: '西城区建材路89号',
    contact: '王厂长',
    phone: '13900000006',
    longitude: 116.321,
    latitude: 39.902,
    status: 'warning',
    monitorDevices: [],
    violationRecords: []
  },
  {
    id: 'ent007',
    name: '东兴制药厂',
    industry: '制药',
    region: '南城区',
    address: '南城区医药产业园A座',
    contact: '赵总',
    phone: '13900000007',
    longitude: 116.389,
    latitude: 39.842,
    status: 'normal',
    monitorDevices: [],
    violationRecords: []
  },
  {
    id: 'ent008',
    name: '海华电镀厂',
    industry: '电镀',
    region: '北城区',
    address: '北城区电镀工业区3号',
    contact: '孙经理',
    phone: '13900000008',
    longitude: 116.478,
    latitude: 39.962,
    status: 'violation',
    monitorDevices: [],
    violationRecords: []
  }
]

function generateIndicators(type: 'wastewater' | 'wastegas') {
  if (type === 'wastewater') {
    return [
      { code: 'COD', name: '化学需氧量', unit: 'mg/L', value: 45 + Math.random() * 100, standardValue: 100, standardLevel: '一级A', overproofRate: 0, status: 'normal' as const },
      { code: 'NH3N', name: '氨氮', unit: 'mg/L', value: 3 + Math.random() * 10, standardValue: 15, standardLevel: '一级A', overproofRate: 0, status: 'normal' as const },
      { code: 'TP', name: '总磷', unit: 'mg/L', value: 0.2 + Math.random() * 1, standardValue: 0.5, standardLevel: '一级A', overproofRate: 0, status: 'normal' as const },
      { code: 'TN', name: '总氮', unit: 'mg/L', value: 10 + Math.random() * 30, standardValue: 20, standardLevel: '一级A', overproofRate: 0, status: 'normal' as const },
      { code: 'PH', name: 'pH值', unit: '', value: 6.5 + Math.random() * 2, standardValue: '6-9', standardLevel: '一级A', overproofRate: 0, status: 'normal' as const }
    ]
  } else {
    return [
      { code: 'SO2', name: '二氧化硫', unit: 'mg/m³', value: 50 + Math.random() * 200, standardValue: 100, standardLevel: '超低排放', overproofRate: 0, status: 'normal' as const },
      { code: 'NOx', name: '氮氧化物', unit: 'mg/m³', value: 80 + Math.random() * 150, standardValue: 50, standardLevel: '超低排放', overproofRate: 0, status: 'normal' as const },
      { code: 'PM', name: '颗粒物', unit: 'mg/m³', value: 5 + Math.random() * 20, standardValue: 10, standardLevel: '超低排放', overproofRate: 0, status: 'normal' as const },
      { code: 'VOCs', name: '挥发性有机物', unit: 'mg/m³', value: 30 + Math.random() * 80, standardValue: 50, standardLevel: '行业标准', overproofRate: 0, status: 'normal' as const }
    ]
  }
}

function calculateOverproof(indicators: any[]) {
  let hasOverproof = false
  let maxRate = 0
  
  indicators.forEach(ind => {
    if (ind.code !== 'PH' && typeof ind.standardValue === 'number') {
      const rate = ((ind.value - ind.standardValue) / ind.standardValue) * 100
      ind.overproofRate = Math.max(0, Number(rate.toFixed(1)))
      if (rate > 0) {
        hasOverproof = true
        maxRate = Math.max(maxRate, rate)
      }
      if (rate > 50) {
        ind.status = 'overproof'
      } else if (rate > 0) {
        ind.status = 'warning'
      } else {
        ind.status = 'normal'
      }
    }
  })
  
  return { hasOverproof, maxRate }
}

export function generateMonitorData(): MonitorData[] {
  const data: MonitorData[] = []
  const now = new Date()
  
  mockEnterprises.forEach((ent, entIndex) => {
    const wastewaterIndicators = generateIndicators('wastewater')
    const wastegasIndicators = generateIndicators('wastegas')
    
    const wwResult = calculateOverproof(wastewaterIndicators)
    const wgResult = calculateOverproof(wastegasIndicators)
    
    if (wwResult.hasOverproof || wgResult.hasOverproof) {
      if (wwResult.maxRate > 50 || wgResult.maxRate > 50) {
        ent.status = 'violation'
      } else {
        ent.status = 'warning'
      }
    }
    
    data.push({
      id: `mon_${ent.id}_ww_${now.getTime()}`,
      enterpriseId: ent.id,
      enterpriseName: ent.name,
      deviceId: `dev_${ent.id}_001`,
      deviceName: '废水在线监测仪',
      monitorTime: now.toISOString(),
      indicators: wastewaterIndicators,
      isOverproof: wwResult.hasOverproof,
      overproofLevel: wwResult.maxRate > 50 ? 'severe' : wwResult.maxRate > 20 ? 'moderate' : wwResult.maxRate > 0 ? 'mild' : undefined
    })
    
    data.push({
      id: `mon_${ent.id}_wg_${now.getTime()}`,
      enterpriseId: ent.id,
      enterpriseName: ent.name,
      deviceId: `dev_${ent.id}_002`,
      deviceName: '废气在线监测仪',
      monitorTime: now.toISOString(),
      indicators: wastegasIndicators,
      isOverproof: wgResult.hasOverproof,
      overproofLevel: wgResult.maxRate > 50 ? 'severe' : wgResult.maxRate > 20 ? 'moderate' : wgResult.maxRate > 0 ? 'mild' : undefined
    })
  })
  
  return data
}

export const mockWarnings: Warning[] = [
  {
    id: 'warn001',
    enterpriseId: 'ent001',
    enterpriseName: '华星化工有限公司',
    deviceId: 'dev_ent001_001',
    indicatorCode: 'COD',
    indicatorName: '化学需氧量',
    overproofRate: 68.5,
    level: 'severe',
    monitorTime: '2024-01-15 14:30:00',
    status: 'processing',
    workOrderId: 'wo001',
    createTime: '2024-01-15 14:31:00'
  },
  {
    id: 'warn002',
    enterpriseId: 'ent002',
    enterpriseName: '盛达钢铁集团',
    deviceId: 'dev_ent002_002',
    indicatorCode: 'SO2',
    indicatorName: '二氧化硫',
    overproofRate: 25.3,
    level: 'mild',
    monitorTime: '2024-01-15 15:10:00',
    status: 'pending',
    createTime: '2024-01-15 15:11:00'
  },
  {
    id: 'warn003',
    enterpriseId: 'ent008',
    enterpriseName: '海华电镀厂',
    deviceId: 'dev_ent008_001',
    indicatorCode: 'TP',
    indicatorName: '总磷',
    overproofRate: 45.2,
    level: 'moderate',
    monitorTime: '2024-01-15 16:20:00',
    status: 'pending',
    createTime: '2024-01-15 16:21:00'
  },
  {
    id: 'warn004',
    enterpriseId: 'ent006',
    enterpriseName: '建安水泥厂',
    deviceId: 'dev_ent006_002',
    indicatorCode: 'PM',
    indicatorName: '颗粒物',
    overproofRate: 18.7,
    level: 'mild',
    monitorTime: '2024-01-15 17:05:00',
    status: 'resolved',
    createTime: '2024-01-15 17:06:00'
  },
  {
    id: 'warn005',
    enterpriseId: 'ent001',
    enterpriseName: '华星化工有限公司',
    deviceId: 'dev_ent001_002',
    indicatorCode: 'VOCs',
    indicatorName: '挥发性有机物',
    overproofRate: 55.0,
    level: 'severe',
    monitorTime: '2024-01-15 17:30:00',
    status: 'pending',
    createTime: '2024-01-15 17:31:00'
  }
]

export const mockWorkOrders: WorkOrder[] = [
  {
    id: 'wo001',
    warningId: 'warn001',
    enterpriseId: 'ent001',
    enterpriseName: '华星化工有限公司',
    type: 'site-inspection',
    priority: 'urgent',
    status: 'inspecting',
    description: '废水中COD浓度严重超标，超标率达68.5%，需立即现场检查',
    siteRequirements: '1. 现场核实废水排放情况\n2. 调取近7天监测数据\n3. 检查污水处理设施运行状况\n4. 采集废水样品送检\n5. 制作现场检查笔录',
    penaltySuggestion: '依据《水污染防治法》第八十三条，建议责令改正或限制生产、停产整治，并处10万元以上100万元以下罚款',
    assigneeId: 'inspector001',
    assigneeName: '李执法',
    teamId: 'team001',
    teamName: '执法一大队一组',
    violationRecords: [],
    createTime: '2024-01-15 14:35:00',
    deadline: '2024-01-16 14:35:00',
    startTime: '2024-01-15 15:00:00',
    escalationLevel: 0,
    isEscalated: false
  },
  {
    id: 'wo002',
    enterpriseId: 'ent004',
    enterpriseName: '恒通电力有限公司',
    type: 'rectification',
    priority: 'high',
    status: 'rectifying',
    description: '烟气排放连续超标，已下达整改通知',
    siteRequirements: '1. 限期7日内完成整改\n2. 提交整改方案\n3. 整改完成后申请复查',
    penaltySuggestion: '已下达《责令改正违法行为决定书》，逾期未改将按日连续处罚',
    assigneeId: 'inspector002',
    assigneeName: '王执法',
    teamId: 'team002',
    teamName: '执法二大队一组',
    violationRecords: [],
    createTime: '2024-01-10 09:00:00',
    deadline: '2024-01-17 09:00:00',
    startTime: '2024-01-10 10:00:00',
    escalationLevel: 0,
    isEscalated: false
  },
  {
    id: 'wo003',
    enterpriseId: 'ent008',
    enterpriseName: '海华电镀厂',
    type: 'site-inspection',
    priority: 'high',
    status: 'pending',
    description: '总磷超标45.2%，需要现场检查',
    siteRequirements: '1. 检查污水处理站运行情况\n2. 核查排污许可证执行情况\n3. 采样监测',
    penaltySuggestion: '超标排放污染物，建议依法查处',
    violationRecords: [],
    createTime: '2024-01-15 16:25:00',
    deadline: '2024-01-16 16:25:00',
    escalationLevel: 0,
    isEscalated: false
  },
  {
    id: 'wo004',
    enterpriseId: 'ent003',
    enterpriseName: '金源造纸厂',
    type: 'verification',
    priority: 'medium',
    status: 'evidence-done',
    description: '整改完成，申请核查验收',
    siteRequirements: '1. 现场核查整改落实情况\n2. 监测排放浓度\n3. 出具核查意见',
    penaltySuggestion: '',
    assigneeId: 'inspector003',
    assigneeName: '赵执法',
    teamId: 'team003',
    teamName: '执法二大队二组',
    violationRecords: [],
    createTime: '2024-01-12 14:00:00',
    deadline: '2024-01-19 14:00:00',
    startTime: '2024-01-13 09:00:00',
    escalationLevel: 0,
    isEscalated: false
  },
  {
    id: 'wo005',
    enterpriseId: 'ent002',
    enterpriseName: '盛达钢铁集团',
    type: 'site-inspection',
    priority: 'medium',
    status: 'pending',
    description: 'SO2轻度超标，需现场核实',
    siteRequirements: '1. 核实废气处理设施运行\n2. 检查在线监测设备校准情况',
    penaltySuggestion: '视现场检查情况决定是否立案',
    violationRecords: [],
    createTime: '2024-01-15 15:15:00',
    deadline: '2024-01-17 15:15:00',
    escalationLevel: 0,
    isEscalated: false
  },
  {
    id: 'wo006',
    enterpriseId: 'ent007',
    enterpriseName: '东兴制药厂',
    type: 'site-inspection',
    priority: 'low',
    status: 'closed',
    description: '例行检查',
    siteRequirements: '常规检查',
    penaltySuggestion: '',
    assigneeId: 'inspector001',
    assigneeName: '李执法',
    teamId: 'team001',
    teamName: '执法一大队一组',
    violationRecords: [],
    createTime: '2024-01-05 09:00:00',
    deadline: '2024-01-12 09:00:00',
    startTime: '2024-01-06 09:00:00',
    endTime: '2024-01-08 16:00:00',
    escalationLevel: 0,
    isEscalated: false
  }
]

export const mockViolationRecords: ViolationRecord[] = [
  {
    id: 'vr001',
    enterpriseId: 'ent001',
    enterpriseName: '华星化工有限公司',
    type: '废水超标排放',
    description: 'COD排放浓度超标68.5%',
    penaltyType: '罚款',
    penaltyAmount: 500000,
    occurrenceTime: '2024-01-15 14:30:00',
    status: 'pending'
  },
  {
    id: 'vr002',
    enterpriseId: 'ent001',
    enterpriseName: '华星化工有限公司',
    type: '废气超标排放',
    description: 'VOCs排放超标55%',
    penaltyType: '罚款+限制生产',
    penaltyAmount: 300000,
    occurrenceTime: '2023-12-20 10:00:00',
    handleTime: '2023-12-28 15:00:00',
    status: 'rectified'
  },
  {
    id: 'vr003',
    enterpriseId: 'ent004',
    enterpriseName: '恒通电力有限公司',
    type: '烟气排放超标',
    description: 'NOx连续超标',
    penaltyType: '按日连续处罚',
    penaltyAmount: 1200000,
    occurrenceTime: '2024-01-05 08:00:00',
    status: 'processing'
  },
  {
    id: 'vr004',
    enterpriseId: 'ent008',
    enterpriseName: '海华电镀厂',
    type: '重金属超标',
    description: '总镍排放超标3倍',
    penaltyType: '罚款+停产整治',
    penaltyAmount: 800000,
    occurrenceTime: '2023-11-15 14:00:00',
    handleTime: '2023-11-25 10:00:00',
    status: 'rectified'
  },
  {
    id: 'vr005',
    enterpriseId: 'ent002',
    enterpriseName: '盛达钢铁集团',
    type: '无组织排放',
    description: '料场未完全封闭，扬尘污染',
    penaltyType: '罚款',
    penaltyAmount: 100000,
    occurrenceTime: '2023-10-20 09:30:00',
    handleTime: '2023-10-28 14:00:00',
    status: 'rectified'
  }
]

export const mockEnforcementTeams: EnforcementTeam[] = [
  {
    id: 'team001',
    name: '执法一大队一组',
    region: '东城区',
    leader: '李执法',
    members: ['inspector001', 'inspector002'],
    memberCount: 2,
    skills: ['废水监测', '废气监测', '危险废物'],
    currentTaskCount: 2,
    maxTaskCount: 5
  },
  {
    id: 'team002',
    name: '执法二大队一组',
    region: '西城区',
    leader: '赵执法',
    members: ['inspector003'],
    memberCount: 1,
    skills: ['废水监测', '污水处理'],
    currentTaskCount: 1,
    maxTaskCount: 3
  },
  {
    id: 'team003',
    name: '执法二大队二组',
    region: '南城区',
    leader: '孙执法',
    members: ['inspector004', 'inspector005'],
    memberCount: 2,
    skills: ['废气监测', '大气污染'],
    currentTaskCount: 0,
    maxTaskCount: 4
  },
  {
    id: 'team004',
    name: '执法三大队一组',
    region: '北城区',
    leader: '周执法',
    members: ['inspector006', 'inspector007', 'inspector008'],
    memberCount: 3,
    skills: ['废水监测', '废气监测', '固废处置'],
    currentTaskCount: 1,
    maxTaskCount: 6
  }
]

export const mockMaintenanceTasks: MaintenanceTask[] = [
  {
    id: 'mt001',
    deviceId: 'dev_ent001_001',
    deviceName: '废水在线监测仪',
    enterpriseId: 'ent001',
    enterpriseName: '华星化工有限公司',
    type: 'routine',
    status: 'pending',
    priority: 'medium',
    description: '设备累计运行7200小时，需进行例行维护保养',
    createTime: '2024-01-14 08:00:00',
    planTime: '2024-01-18 09:00:00',
    runningHours: 7200,
    assigneeTeam: '运维一班'
  },
  {
    id: 'mt002',
    deviceId: 'dev_ent003_002',
    deviceName: '废气在线监测仪',
    enterpriseId: 'ent003',
    enterpriseName: '金源造纸厂',
    type: 'calibration',
    status: 'processing',
    priority: 'high',
    description: '数据漂移超标，需进行零点和量程校准',
    createTime: '2024-01-15 10:00:00',
    planTime: '2024-01-15 14:00:00',
    runningHours: 3500,
    assigneeTeam: '运维二班'
  },
  {
    id: 'mt003',
    deviceId: 'dev_ent005_001',
    deviceName: '废水在线监测仪',
    enterpriseId: 'ent005',
    enterpriseName: '鑫隆印染厂',
    type: 'fault',
    status: 'pending',
    priority: 'urgent',
    description: '设备故障停机，数据上传中断',
    createTime: '2024-01-15 16:30:00',
    planTime: '2024-01-15 18:00:00',
    runningHours: 5200
  },
  {
    id: 'mt004',
    deviceId: 'dev_ent004_002',
    deviceName: '废气在线监测仪',
    enterpriseId: 'ent004',
    enterpriseName: '恒通电力有限公司',
    type: 'routine',
    status: 'completed',
    priority: 'low',
    description: '例行季度维护',
    createTime: '2024-01-05 08:00:00',
    planTime: '2024-01-08 09:00:00',
    completeTime: '2024-01-08 16:00:00',
    runningHours: 8800,
    assigneeTeam: '运维一班'
  }
]

export const mockMaintenanceTeams: MaintenanceTeam[] = [
  {
    id: 'mt_team001',
    name: '运维一班',
    members: ['陈工', '刘工'],
    skills: ['废水监测仪', '废气监测仪', 'CEMS系统'],
    currentTaskCount: 1
  },
  {
    id: 'mt_team002',
    name: '运维二班',
    members: ['张工', '王工'],
    skills: ['COD分析仪', '氨氮分析仪', '数据采集仪'],
    currentTaskCount: 1
  },
  {
    id: 'mt_team003',
    name: '运维三班',
    members: ['李工', '赵工', '孙工'],
    skills: ['烟气分析仪', '颗粒物监测仪', 'VOCs监测仪'],
    currentTaskCount: 0
  }
]

export const mockRectificationReports: RectificationReport[] = [
  {
    id: 'rr001',
    workOrderId: 'wo002',
    enterpriseId: 'ent004',
    title: '恒通电力烟气超标整改报告',
    content: '针对烟气NOx超标的问题，我厂高度重视，立即组织技术力量进行整改...',
    measures: [
      '更换脱硝催化剂，提高脱硝效率',
      '优化燃烧控制，降低NOx生成',
      '增加在线监测频次，实时监控排放',
      '制定应急预案，防止再次超标'
    ],
    attachments: ['整改方案.pdf', '催化剂检测报告.pdf', '运维记录.xlsx'],
    submitTime: '2024-01-15 10:00:00',
    status: 'pending'
  },
  {
    id: 'rr002',
    workOrderId: 'wo004',
    enterpriseId: 'ent003',
    title: '金源造纸厂废水整改完成报告',
    content: '已按要求完成污水处理站升级改造，现申请核查验收...',
    measures: [
      '新增深度处理工艺',
      '升级曝气系统',
      '完善污泥处理设施',
      '加强运行管理'
    ],
    attachments: ['竣工验收报告.pdf', '监测报告.pdf'],
    submitTime: '2024-01-11 14:00:00',
    reviewerId: 'inspector003',
    reviewerName: '赵执法',
    reviewOpinion: '整改措施到位，监测数据达标，同意通过验收',
    reviewTime: '2024-01-13 16:00:00',
    status: 'approved'
  }
]

export function generateTrajectories(): EnforcementTrajectory[] {
  const trajectories: EnforcementTrajectory[] = []
  const baseTime = Date.now() - 3600000
  
  const inspectorPaths: Record<string, { lon: number; lat: number }[]> = {
    'inspector001': [
      { lon: 116.407, lat: 39.904 },
      { lon: 116.415, lat: 39.912 },
      { lon: 116.423, lat: 39.925 },
      { lon: 116.427, lat: 39.938 }
    ],
    'inspector002': [
      { lon: 116.456, lat: 39.978 },
      { lon: 116.450, lat: 39.968 },
      { lon: 116.445, lat: 39.955 }
    ],
    'inspector003': [
      { lon: 116.345, lat: 39.915 },
      { lon: 116.360, lat: 39.900 },
      { lon: 116.380, lat: 39.880 },
      { lon: 116.397, lat: 39.856 }
    ]
  }
  
  Object.entries(inspectorPaths).forEach(([inspectorId, path]) => {
    const inspector = mockUsers.find(u => u.id === inspectorId)
    path.forEach((point, index) => {
      trajectories.push({
        id: `traj_${inspectorId}_${index}`,
        workOrderId: `wo00${parseInt(inspectorId.slice(-1))}`,
        inspectorId,
        inspectorName: inspector?.realName || '',
        longitude: point.lon + (Math.random() - 0.5) * 0.01,
        latitude: point.lat + (Math.random() - 0.5) * 0.01,
        timestamp: new Date(baseTime + index * 600000).toISOString(),
        status: index === path.length - 1 ? '检查中' : '移动中'
      })
    })
  })
  
  return trajectories
}

export function getStatisticsData() {
  const regions = ['东城区', '西城区', '南城区', '北城区']
  const industries = ['化工', '钢铁', '造纸', '电力', '印染', '建材', '制药', '电镀']
  
  const byRegion = regions.map(region => ({
    region,
    overproofCount: Math.floor(Math.random() * 20) + 5,
    penaltyAmount: Math.floor(Math.random() * 1000) + 100,
    rectificationRate: Number((70 + Math.random() * 25).toFixed(1)),
    workOrderCount: Math.floor(Math.random() * 30) + 10,
    closedCount: Math.floor(Math.random() * 25) + 5
  }))
  
  const byIndustry = industries.map(industry => ({
    industry,
    overproofCount: Math.floor(Math.random() * 15) + 2,
    penaltyAmount: Math.floor(Math.random() * 800) + 50,
    rectificationRate: Number((65 + Math.random() * 30).toFixed(1)),
    workOrderCount: Math.floor(Math.random() * 20) + 5,
    closedCount: Math.floor(Math.random() * 18) + 3
  }))
  
  return { byRegion, byIndustry }
}
