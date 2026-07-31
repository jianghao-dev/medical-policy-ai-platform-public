"use client";

import {
  Bell,
  BellRing,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  ExternalLink,
  Filter,
  ListChecks,
  Save,
  Settings2,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { createContext, useContext, useMemo, useState } from "react";

type PolicyCategory = "集采" | "基药目录" | "医药合规" | "医疗服务价格";
type WarningRisk = "紧急" | "重要" | "一般";
type WarningStatus =
  | "新发现"
  | "待研判"
  | "解读中"
  | "待审核"
  | "已形成报告"
  | "已通知客户"
  | "已归档";
type WarningMetricKey = "today" | "urgent" | "effective" | "review" | "processed" | "source";
type MessageTab = "政策预警" | "系统通知" | "我的任务";

type WarningRecord = {
  id: string;
  title: string;
  risk: WarningRisk;
  department: string;
  publishedAt: string;
  effectiveAt: string;
  region: string;
  field: PolicyCategory;
  status: WarningStatus;
  owner: string;
  affectedCustomers: number;
  sourceStatus: string;
  sourceName: string;
  sourceUrl: string;
  summary: string;
  whyImportant: string;
  aiJudgement: string;
  riskBasis: string[];
  keyChanges: string[];
  lifecycle: string[];
  expertOpinion: string;
  processingRecord: string[];
  nextTask: string;
  todayAdded?: boolean;
  effectiveSoon?: boolean;
  sourceAbnormal?: boolean;
};

type WarningMessage = {
  id: string;
  tab: MessageTab;
  title: string;
  detail: string;
  time: string;
  alertId?: string;
};

const warningRecords: WarningRecord[] = [
  {
    id: "alert-central-procurement",
    title: "国家组织药品集中采购续约规则更新（演示）",
    risk: "紧急",
    department: "国家医疗保障局（演示）",
    publishedAt: "2026-07-31",
    effectiveAt: "2026-08-05",
    region: "全国",
    field: "集采",
    status: "待研判",
    owner: "李老师（演示）",
    affectedCustomers: 6,
    sourceStatus: "来源页面可访问（演示）",
    sourceName: "国家医疗保障局",
    sourceUrl: "http://www.nhsa.gov.cn/",
    summary: "发现一条与药品集中采购续约安排相关的新增政策记录，等待专家确认适用范围。（演示）",
    whyImportant: "距离演示生效日期较近，且可能影响多个集采项目的续约准备节奏。（演示判断）",
    aiJudgement: "建议优先核对涉及品种、续约窗口与申报材料，再判断是否需要形成客户专项提示。（演示）",
    riskBasis: ["距生效日期 5 天（演示）", "影响客户数为 6 家（演示）", "涉及集采续约关键节点（演示）"],
    keyChanges: ["续约时间窗口发生调整（演示）", "申报材料要求出现新增项（演示）", "部分品种需补充说明（演示）"],
    lifecycle: ["已发现", "待研判", "待专家审核", "待通知客户"],
    expertOpinion: "尚未填写专家意见（演示）。",
    processingRecord: ["09:10 系统发现来源页面变化（演示）", "09:18 完成初步风险分级（演示）"],
    nextTask: "专家核对涉及品种与申报窗口（演示任务）",
    todayAdded: true,
    effectiveSoon: true,
  },
  {
    id: "alert-guangdong-price",
    title: "广东省医疗服务价格项目调整通知（演示）",
    risk: "重要",
    department: "广东省医疗保障局（演示）",
    publishedAt: "2026-07-30",
    effectiveAt: "2026-08-20",
    region: "广东",
    field: "医疗服务价格",
    status: "解读中",
    owner: "陈老师（演示）",
    affectedCustomers: 4,
    sourceStatus: "来源页面可访问（演示）",
    sourceName: "广东省医疗保障局",
    sourceUrl: "http://hsa.gd.gov.cn/",
    summary: "演示一条医疗服务价格项目调整预警，当前处于政策解读阶段。（演示）",
    whyImportant: "可能影响广东地区医疗机构的价格申报与项目管理工作。（演示判断）",
    aiJudgement: "建议梳理调整项目、执行日期与医疗机构申报要求。（演示）",
    riskBasis: ["涉及广东地区（演示）", "影响 4 家客户（演示）", "执行日期临近（演示）"],
    keyChanges: ["部分项目价格调整（演示）", "申报口径更新（演示）"],
    lifecycle: ["已发现", "解读中", "待专家审核", "待通知客户"],
    expertOpinion: "待解读完成后由专家补充。（演示）",
    processingRecord: ["昨日 16:40 纳入监控列表（演示）", "今日 10:05 指派给陈老师（演示）"],
    nextTask: "完成价格项目变更清单（演示任务）",
    effectiveSoon: true,
  },
  {
    id: "alert-essential-medicine",
    title: "基本药物目录动态调整工作安排（演示）",
    risk: "一般",
    department: "国家卫生健康委员会（演示）",
    publishedAt: "2026-07-29",
    effectiveAt: "2026-09-01",
    region: "全国",
    field: "基药目录",
    status: "待审核",
    owner: "周老师（演示）",
    affectedCustomers: 2,
    sourceStatus: "来源页面可访问（演示）",
    sourceName: "国家药品供应保障综合管理信息平台",
    sourceUrl: "https://cdsip.nhc.gov.cn/index.html",
    summary: "用于演示基本药物目录动态调整政策进入专家审核环节。（演示）",
    whyImportant: "可能影响相关产品的目录准入研判，但当前演示风险较低。（演示判断）",
    aiJudgement: "建议核对目录调整范围，并等待专家确认后形成正式结论。（演示）",
    riskBasis: ["生效时间相对充足（演示）", "影响客户数为 2 家（演示）"],
    keyChanges: ["目录动态调整安排更新（演示）", "材料提交节点变化（演示）"],
    lifecycle: ["已发现", "已解读", "待审核", "待归档"],
    expertOpinion: "已形成初步意见，等待复核。（演示）",
    processingRecord: ["7 月 29 日完成初步解读（演示）", "7 月 30 日提交专家审核（演示）"],
    nextTask: "完成专家审核（演示任务）",
  },
  {
    id: "alert-compliance-source",
    title: "医药企业合规监管信息页面变化（演示）",
    risk: "重要",
    department: "国家药品监督管理局（演示）",
    publishedAt: "2026-07-31",
    effectiveAt: "待确认（演示）",
    region: "全国",
    field: "医药合规",
    status: "新发现",
    owner: "待分派",
    affectedCustomers: 3,
    sourceStatus: "原文状态异常，待人工复核（演示）",
    sourceName: "国家药品监督管理局",
    sourceUrl: "https://www.nmpa.gov.cn/",
    summary: "监控到来源页面状态变化，尚未确认是否为正式政策更新。（演示）",
    whyImportant: "来源状态异常可能影响政策采集完整性，需要优先人工复核。（演示判断）",
    aiJudgement: "暂不形成政策结论，先核验来源官网与原文状态。（演示）",
    riskBasis: ["来源页面状态异常（演示）", "涉及医药合规领域（演示）"],
    keyChanges: ["当前仅确认页面状态变化（演示）", "政策内容尚待人工确认（演示）"],
    lifecycle: ["已发现", "待来源核验", "待研判", "待分派"],
    expertOpinion: "尚未完成来源核验。（演示）",
    processingRecord: ["11:26 记录页面状态异常（演示）"],
    nextTask: "人工打开来源官网进行核验（演示任务）",
    todayAdded: true,
    sourceAbnormal: true,
  },
  {
    id: "alert-procurement-archived",
    title: "广东省药品招采公示信息更新（演示）",
    risk: "一般",
    department: "广东省药品交易中心（演示）",
    publishedAt: "2026-07-25",
    effectiveAt: "2026-08-30",
    region: "广东",
    field: "集采",
    status: "已归档",
    owner: "王老师（演示）",
    affectedCustomers: 1,
    sourceStatus: "来源页面可访问（演示）",
    sourceName: "广东省药品交易中心",
    sourceUrl: "https://www.gdmede.com.cn/",
    summary: "演示一条已经完成处理并归档的药品招采公示信息。（演示）",
    whyImportant: "已完成核验，当前无需新增处理动作。（演示判断）",
    aiJudgement: "保留处理记录供后续追溯。（演示）",
    riskBasis: ["已完成专家确认（演示）", "仅影响 1 家客户（演示）"],
    keyChanges: ["招采公示信息更新（演示）"],
    lifecycle: ["已发现", "已研判", "已审核", "已归档"],
    expertOpinion: "确认作为一般预警归档。（演示）",
    processingRecord: ["7 月 26 日完成研判（演示）", "7 月 27 日完成归档（演示）"],
    nextTask: "无待办任务（演示）",
  },
  {
    id: "alert-price-notified",
    title: "医疗服务价格申报口径提示（演示）",
    risk: "重要",
    department: "广东省发展和改革委员会（演示）",
    publishedAt: "2026-07-24",
    effectiveAt: "2026-08-15",
    region: "广东",
    field: "医疗服务价格",
    status: "已通知客户",
    owner: "刘老师（演示）",
    affectedCustomers: 5,
    sourceStatus: "来源页面可访问（演示）",
    sourceName: "广东省发展和改革委员会",
    sourceUrl: "http://drc.gd.gov.cn/",
    summary: "用于演示已经完成审核并通知客户的医疗服务价格预警。（演示）",
    whyImportant: "影响 5 家演示客户的申报准备，已完成演示通知。（演示判断）",
    aiJudgement: "建议继续保留执行日期提醒。（演示）",
    riskBasis: ["影响客户数为 5 家（演示）", "已完成专家审核（演示）"],
    keyChanges: ["申报口径说明更新（演示）"],
    lifecycle: ["已发现", "已研判", "已审核", "已通知客户"],
    expertOpinion: "确认形成客户提示。（演示）",
    processingRecord: ["7 月 25 日完成解读（演示）", "7 月 28 日完成客户通知（演示）"],
    nextTask: "跟踪执行日期（演示任务）",
  },
];

const messages: WarningMessage[] = [
  { id: "message-1", tab: "政策预警", title: "新增紧急预警（演示）", detail: "集采续约规则进入待研判。", time: "09:18", alertId: "alert-central-procurement" },
  { id: "message-2", tab: "政策预警", title: "来源状态异常（演示）", detail: "医药合规来源页面等待人工复核。", time: "11:26", alertId: "alert-compliance-source" },
  { id: "message-3", tab: "政策预警", title: "政策即将生效（演示）", detail: "医疗服务价格项目调整进入提醒窗口。", time: "昨天", alertId: "alert-guangdong-price" },
  { id: "message-4", tab: "政策预警", title: "预警待专家审核（演示）", detail: "基本药物目录动态调整等待复核。", time: "昨天", alertId: "alert-essential-medicine" },
  { id: "message-5", tab: "系统通知", title: "监控规则已运行（演示）", detail: "18 个指定官网均为前端状态展示。", time: "08:00" },
  { id: "message-6", tab: "系统通知", title: "演示数据已重置", detail: "刷新页面后预警处理状态恢复。", time: "周二" },
  { id: "message-7", tab: "我的任务", title: "待核对涉及品种（演示）", detail: "负责人：李老师（演示）。", time: "今天" , alertId: "alert-central-procurement" },
  { id: "message-8", tab: "我的任务", title: "待复核来源官网（演示）", detail: "负责人：待分派。", time: "今天", alertId: "alert-compliance-source" },
];

const metricDefinitions: Array<{
  key: WarningMetricKey;
  label: string;
  note: string;
  icon: typeof Bell;
}> = [
  { key: "today", label: "今日新增", note: "今天发现（演示）", icon: BellRing },
  { key: "urgent", label: "高风险预警", note: "紧急级别（演示）", icon: CircleAlert },
  { key: "effective", label: "即将生效", note: "进入提醒窗口（演示）", icon: Clock3 },
  { key: "review", label: "待专家审核", note: "等待人工确认（演示）", icon: UserCheck },
  { key: "processed", label: "已处理", note: "已通知或归档（演示）", icon: CheckCircle2 },
  { key: "source", label: "来源异常", note: "需要人工核验（演示）", icon: ShieldCheck },
];

const trendSeries = {
  全部: [24, 38, 31, 52, 45, 63, 57, 72, 60, 81, 69, 88],
  紧急: [10, 16, 12, 26, 18, 33, 25, 39, 30, 44, 36, 48],
  重要: [18, 28, 24, 39, 34, 48, 43, 56, 49, 63, 58, 72],
};

type WarningContextValue = {
  messageOpen: boolean;
  setMessageOpen: (open: boolean) => void;
  selectedAlertId: string | null;
  setSelectedAlertId: (id: string | null) => void;
  readMessageIds: string[];
  setReadMessageIds: React.Dispatch<React.SetStateAction<string[]>>;
  activeMessageTab: MessageTab;
  setActiveMessageTab: (tab: MessageTab) => void;
  statusOverrides: Record<string, WarningStatus>;
  setStatusOverrides: React.Dispatch<React.SetStateAction<Record<string, WarningStatus>>>;
  ownerOverrides: Record<string, string>;
  setOwnerOverrides: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  riskOverrides: Record<string, WarningRisk>;
  setRiskOverrides: React.Dispatch<React.SetStateAction<Record<string, WarningRisk>>>;
  onNavigate: (tab: "预警监控" | "监控规则") => void;
};

const WarningContext = createContext<WarningContextValue | null>(null);

function useWarningContext() {
  const value = useContext(WarningContext);
  if (!value) throw new Error("Policy warning components must be used inside PolicyWarningProvider");
  return value;
}

export function PolicyWarningProvider({
  children,
  onNavigate,
}: {
  children: React.ReactNode;
  onNavigate: (tab: "预警监控" | "监控规则") => void;
}) {
  const [messageOpen, setMessageOpen] = useState(false);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [readMessageIds, setReadMessageIds] = useState<string[]>([]);
  const [activeMessageTab, setActiveMessageTab] = useState<MessageTab>("政策预警");
  const [statusOverrides, setStatusOverrides] = useState<Record<string, WarningStatus>>({});
  const [ownerOverrides, setOwnerOverrides] = useState<Record<string, string>>({});
  const [riskOverrides, setRiskOverrides] = useState<Record<string, WarningRisk>>({});

  return (
    <WarningContext.Provider
      value={{
        messageOpen,
        setMessageOpen,
        selectedAlertId,
        setSelectedAlertId,
        readMessageIds,
        setReadMessageIds,
        activeMessageTab,
        setActiveMessageTab,
        statusOverrides,
        setStatusOverrides,
        ownerOverrides,
        setOwnerOverrides,
        riskOverrides,
        setRiskOverrides,
        onNavigate,
      }}
    >
      {children}
    </WarningContext.Provider>
  );
}

export function PolicyWarningMessageButton() {
  const context = useWarningContext();
  const unreadCount = messages.length - context.readMessageIds.length;

  return (
    <button
      type="button"
      className="message-center-trigger"
      aria-label={`消息中心，${unreadCount} 条未读消息（演示）`}
      aria-expanded={context.messageOpen}
      data-testid="message-center-trigger"
      onClick={() => {
        context.setSelectedAlertId(null);
        context.setMessageOpen(!context.messageOpen);
      }}
    >
      <Bell size={20} strokeWidth={1.7} aria-hidden="true" />
      {unreadCount > 0 ? <span className="message-count-badge">{unreadCount}</span> : null}
    </button>
  );
}

function riskClass(risk: WarningRisk) {
  return risk === "紧急" ? "urgent" : risk === "重要" ? "important" : "general";
}

export function PolicyWarningPanel({ activeTab, searchQuery }: { activeTab: string; searchQuery: string }) {
  const context = useWarningContext();
  const [activeMetric, setActiveMetric] = useState<WarningMetricKey | null>(null);
  const [riskFilter, setRiskFilter] = useState("全部风险");
  const [departmentFilter, setDepartmentFilter] = useState("全部部门");
  const [regionFilter, setRegionFilter] = useState("全部地区");
  const [fieldFilter, setFieldFilter] = useState("全部领域");
  const [timeFilter, setTimeFilter] = useState("全部时间");
  const [statusFilter, setStatusFilter] = useState("全部状态");
  const [ownerFilter, setOwnerFilter] = useState("全部负责人");
  const [customerFilter, setCustomerFilter] = useState("全部客户影响");
  const [trendMode, setTrendMode] = useState<keyof typeof trendSeries>("全部");
  const [ruleKeyword, setRuleKeyword] = useState("集采、基药目录、医药合规、医疗服务价格");
  const [ruleRegion, setRuleRegion] = useState("全国 + 广东");
  const [ruleRisk, setRuleRisk] = useState("紧急 + 重要");
  const [ruleChannel, setRuleChannel] = useState("站内消息");
  const [ruleEnabled, setRuleEnabled] = useState(true);
  const [ruleFeedback, setRuleFeedback] = useState("监控规则仅保存于当前页面演示状态，刷新后恢复。 ");

  const currentRisk = (record: WarningRecord) => context.riskOverrides[record.id] ?? record.risk;
  const currentStatus = (record: WarningRecord) => context.statusOverrides[record.id] ?? record.status;
  const currentOwner = (record: WarningRecord) => context.ownerOverrides[record.id] ?? record.owner;

  const metrics = useMemo(() => {
    const processedStatuses: WarningStatus[] = ["已通知客户", "已归档"];
    return {
      today: warningRecords.filter((record) => record.todayAdded).length,
      urgent: warningRecords.filter(
        (record) => (context.riskOverrides[record.id] ?? record.risk) === "紧急",
      ).length,
      effective: warningRecords.filter((record) => record.effectiveSoon).length,
      review: warningRecords.filter(
        (record) => (context.statusOverrides[record.id] ?? record.status) === "待审核",
      ).length,
      processed: warningRecords.filter((record) =>
        processedStatuses.includes(context.statusOverrides[record.id] ?? record.status),
      ).length,
      source: warningRecords.filter((record) => record.sourceAbnormal).length,
    };
  }, [context.riskOverrides, context.statusOverrides]);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("zh-CN");
    return warningRecords.filter((record) => {
      const risk = context.riskOverrides[record.id] ?? record.risk;
      const status = context.statusOverrides[record.id] ?? record.status;
      const owner = context.ownerOverrides[record.id] ?? record.owner;
      const metricMatches =
        !activeMetric ||
        (activeMetric === "today" && record.todayAdded) ||
        (activeMetric === "urgent" && risk === "紧急") ||
        (activeMetric === "effective" && record.effectiveSoon) ||
        (activeMetric === "review" && status === "待审核") ||
        (activeMetric === "processed" && ["已通知客户", "已归档"].includes(status)) ||
        (activeMetric === "source" && record.sourceAbnormal);
      const searchMatches =
        !query ||
        [record.title, record.department, record.region, record.field, record.summary]
          .join(" ")
          .toLocaleLowerCase("zh-CN")
          .includes(query);
      return (
        metricMatches &&
        searchMatches &&
        (riskFilter === "全部风险" || risk === riskFilter) &&
        (departmentFilter === "全部部门" || record.department === departmentFilter) &&
        (regionFilter === "全部地区" || record.region === regionFilter) &&
        (fieldFilter === "全部领域" || record.field === fieldFilter) &&
        (timeFilter === "全部时间" || (timeFilter === "7 日内生效" ? record.effectiveSoon : record.effectiveAt !== "待确认（演示）")) &&
        (statusFilter === "全部状态" || status === statusFilter) &&
        (ownerFilter === "全部负责人" || owner === ownerFilter) &&
        (customerFilter === "全部客户影响" || (customerFilter === "影响客户" ? record.affectedCustomers > 0 : record.affectedCustomers === 0))
      );
    });
  }, [activeMetric, customerFilter, departmentFilter, fieldFilter, ownerFilter, regionFilter, riskFilter, searchQuery, statusFilter, timeFilter, context.ownerOverrides, context.riskOverrides, context.statusOverrides]);

  const fieldCounts = (["集采", "基药目录", "医药合规", "医疗服务价格"] as PolicyCategory[]).map((field) => ({
    field,
    count: warningRecords.filter((record) => record.field === field).length,
  }));

  function clearFilters() {
    setActiveMetric(null);
    setRiskFilter("全部风险");
    setDepartmentFilter("全部部门");
    setRegionFilter("全部地区");
    setFieldFilter("全部领域");
    setTimeFilter("全部时间");
    setStatusFilter("全部状态");
    setOwnerFilter("全部负责人");
    setCustomerFilter("全部客户影响");
  }

  if (activeTab === "监控规则") {
    return (
      <div className="warning-rules" data-testid="policy-monitoring-rules">
        <section className="content-card warning-rule-summary">
          <div className="card-heading">
            <div>
              <span className="card-kicker">订阅与通知偏好（演示）</span>
              <h2>监控范围</h2>
            </div>
            <span className="result-count">不连接真实监控或推送</span>
          </div>
          <div className="rule-summary-grid">
            <div><span>地区</span><strong>全国、广东（演示）</strong></div>
            <div><span>业务领域</span><strong>集采、基药目录、医药合规、医疗服务价格</strong></div>
            <div><span>发布部门</span><strong>第一版指定官网对应部门（演示）</strong></div>
            <div><span>风险等级</span><strong>紧急、重要、一般</strong></div>
            <div><span>通知渠道</span><strong>站内消息；飞书、企业微信、邮件仅展示</strong></div>
            <div><span>通知频率</span><strong>即时 / 每日汇总（演示）</strong></div>
          </div>
        </section>

        <section className="content-card warning-rule-builder">
          <div className="card-heading">
            <div>
              <span className="card-kicker">可视化规则（演示）</span>
              <h2>规则设置</h2>
            </div>
            <button
              type="button"
              className={`rule-status-toggle${ruleEnabled ? " is-enabled" : ""}`}
              aria-pressed={ruleEnabled}
              onClick={() => setRuleEnabled((current) => !current)}
            >
              {ruleEnabled ? "已启用" : "已停用"}
            </button>
          </div>
          <div className="rule-form-grid">
            <label>关键词<input value={ruleKeyword} onChange={(event) => setRuleKeyword(event.target.value)} /></label>
            <label>地区<select value={ruleRegion} onChange={(event) => setRuleRegion(event.target.value)}><option>全国 + 广东</option><option>全国</option><option>广东</option></select></label>
            <label>触发等级<select value={ruleRisk} onChange={(event) => setRuleRisk(event.target.value)}><option>紧急 + 重要</option><option>全部等级</option><option>仅紧急</option></select></label>
            <label>通知渠道<select value={ruleChannel} onChange={(event) => setRuleChannel(event.target.value)}><option>站内消息</option><option>飞书（仅展示）</option><option>企业微信（仅展示）</option><option>邮件（仅展示）</option></select></label>
          </div>
          <div className="rule-form-footer">
            <p aria-live="polite">{ruleFeedback}</p>
            <button type="button" onClick={() => setRuleFeedback("规则设置已保存为当前前端演示状态，未启动真实监控或通知。")}> <Save size={17} aria-hidden="true" />保存演示设置</button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="warning-dashboard" data-testid="policy-alert-page">
      <section className="urgent-bulletin" aria-label="紧急预警提示">
        <span><CircleAlert size={19} aria-hidden="true" />紧急预警（演示）</span>
        <strong>集采续约规则更新进入待研判，距离演示生效日期 5 天。</strong>
        <button type="button" onClick={() => { context.setMessageOpen(false); context.setSelectedAlertId("alert-central-procurement"); }}>查看详情<ChevronRight size={16} aria-hidden="true" /></button>
      </section>

      <section className="warning-metric-grid" aria-label="预警概览指标">
        {metricDefinitions.map((metric) => {
          const Icon = metric.icon;
          const active = activeMetric === metric.key;
          return (
            <button key={metric.key} type="button" className={`warning-metric-card${active ? " is-active" : ""}`} aria-pressed={active} data-testid={`warning-metric-${metric.key}`} onClick={() => setActiveMetric(active ? null : metric.key)}>
              <span className={`warning-metric-icon ${metric.key}`}><Icon size={19} aria-hidden="true" /></span>
              <span className="warning-metric-copy"><small>{metric.label}</small><strong>{metrics[metric.key]}</strong><em>{metric.note}</em></span>
            </button>
          );
        })}
      </section>

      <section className="warning-analysis-grid">
        <article className="content-card warning-chart-card" data-testid="warning-trend-chart">
          <div className="card-heading compact">
            <div><span className="card-kicker">近 30 天（演示）</span><h2>政策预警趋势</h2></div>
            <div className="chart-switch" aria-label="趋势类型">
              {(Object.keys(trendSeries) as Array<keyof typeof trendSeries>).map((mode) => <button type="button" key={mode} className={trendMode === mode ? "is-active" : ""} onClick={() => setTrendMode(mode)}>{mode}</button>)}
            </div>
          </div>
          <div className="trend-chart" aria-label={`${trendMode}预警趋势演示图`}>
            {trendSeries[trendMode].map((value, index) => <span key={`${trendMode}-${index}`} style={{ height: `${value}%` }}><i>{index + 1}</i></span>)}
          </div>
          <div className="chart-axis"><span>30 天前</span><span>今天</span></div>
        </article>

        <article className="content-card warning-chart-card" data-testid="warning-field-distribution">
          <div className="card-heading compact"><div><span className="card-kicker">第一版业务范围</span><h2>领域分布</h2></div><span className="result-count">共 {warningRecords.length} 条（演示）</span></div>
          <div className="field-distribution">
            {fieldCounts.map(({ field, count }) => <button type="button" key={field} className={fieldFilter === field ? "is-active" : ""} onClick={() => setFieldFilter(fieldFilter === field ? "全部领域" : field)}><span><strong>{field}</strong><em>{count} 条</em></span><i><b style={{ width: `${Math.max(24, count * 38)}%` }} /></i></button>)}
          </div>
        </article>
      </section>

      <section className="content-card warning-list-card" data-testid="warning-list">
        <div className="card-heading">
          <div><span className="card-kicker">筛选、查看与处理（演示）</span><h2>政策预警列表</h2></div>
          <div className="warning-list-heading-actions"><span className="result-count">当前 {filteredRecords.length} 条</span><button type="button" onClick={clearFilters}>清除筛选</button></div>
        </div>
        <div className="warning-filters" aria-label="政策预警筛选条件">
          <label><Filter size={15} aria-hidden="true" /><select aria-label="风险等级" value={riskFilter} onChange={(event) => setRiskFilter(event.target.value)}><option>全部风险</option><option>紧急</option><option>重要</option><option>一般</option></select></label>
          <label><select aria-label="发布部门" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}><option>全部部门</option>{[...new Set(warningRecords.map((record) => record.department))].map((value) => <option key={value}>{value}</option>)}</select></label>
          <label><select aria-label="地区" value={regionFilter} onChange={(event) => setRegionFilter(event.target.value)}><option>全部地区</option><option>全国</option><option>广东</option></select></label>
          <label><select aria-label="业务领域" value={fieldFilter} onChange={(event) => setFieldFilter(event.target.value)}><option>全部领域</option><option>集采</option><option>基药目录</option><option>医药合规</option><option>医疗服务价格</option></select></label>
          <label><select aria-label="生效时间" value={timeFilter} onChange={(event) => setTimeFilter(event.target.value)}><option>全部时间</option><option>7 日内生效</option><option>30 日内生效</option></select></label>
          <label><select aria-label="处理状态" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>全部状态</option>{["新发现", "待研判", "解读中", "待审核", "已形成报告", "已通知客户", "已归档"].map((value) => <option key={value}>{value}</option>)}</select></label>
          <label><select aria-label="负责人" value={ownerFilter} onChange={(event) => setOwnerFilter(event.target.value)}><option>全部负责人</option>{[...new Set(warningRecords.map((record) => currentOwner(record)))].map((value) => <option key={value}>{value}</option>)}</select></label>
          <label><select aria-label="客户影响" value={customerFilter} onChange={(event) => setCustomerFilter(event.target.value)}><option>全部客户影响</option><option>影响客户</option><option>无客户影响</option></select></label>
        </div>

        <div className="warning-table-wrap">
          <table className="warning-table">
            <thead><tr><th>风险</th><th>政策名称</th><th>发布部门 / 地区</th><th>业务领域</th><th>生效时间</th><th>状态</th><th>负责人</th></tr></thead>
            <tbody>
              {filteredRecords.map((record) => <tr key={record.id}>
                <td><span className={`risk-badge ${riskClass(currentRisk(record))}`}>{currentRisk(record)}</span></td>
                <td><button type="button" className="warning-title-button" data-testid={`warning-row-${record.id}`} onClick={() => { context.setMessageOpen(false); context.setSelectedAlertId(record.id); }}><strong>{record.title}</strong><small>影响 {record.affectedCustomers} 家客户（演示）</small></button></td>
                <td><strong>{record.department}</strong><small>{record.region}</small></td>
                <td>{record.field}</td><td>{record.effectiveAt}</td><td><span className="status-pill">{currentStatus(record)}</span></td><td>{currentOwner(record)}</td>
              </tr>)}
            </tbody>
          </table>
          {filteredRecords.length === 0 ? <div className="warning-empty"><ListChecks size={22} aria-hidden="true" /><strong>没有符合当前条件的演示预警</strong><button type="button" onClick={clearFilters}>清除筛选</button></div> : null}
        </div>
        <p className="warning-demo-boundary"><ShieldCheck size={16} aria-hidden="true" />所有指标、预警、风险判断、客户影响与处理结果均为前端演示数据；未连接真实官网监控、AI 分析、数据库或外部通知服务。</p>
      </section>
    </div>
  );
}

export function PolicyWarningOverlays() {
  const context = useWarningContext();
  const selectedRecord = warningRecords.find((record) => record.id === context.selectedAlertId) ?? null;
  const [activeActionMessage, setActiveActionMessage] = useState("选择处理动作后，将在当前页面显示演示反馈。 ");
  const [expertReason, setExpertReason] = useState("");
  const selectedRisk = selectedRecord ? context.riskOverrides[selectedRecord.id] ?? selectedRecord.risk : "一般";
  const selectedStatus = selectedRecord ? context.statusOverrides[selectedRecord.id] ?? selectedRecord.status : "新发现";
  const selectedOwner = selectedRecord ? context.ownerOverrides[selectedRecord.id] ?? selectedRecord.owner : "待分派";
  const unreadCount = messages.length - context.readMessageIds.length;
  const visibleMessages = messages.filter((message) => message.tab === context.activeMessageTab);

  function openAlert(alertId: string) {
    context.setMessageOpen(false);
    context.setSelectedAlertId(alertId);
  }

  function markMessageRead(messageId: string) {
    context.setReadMessageIds((current) => current.includes(messageId) ? current : [...current, messageId]);
  }

  return (
    <>
      {context.messageOpen ? (
        <div className="drawer-layer" data-testid="message-center-drawer">
          <button type="button" className="drawer-backdrop" aria-label="关闭消息中心" onClick={() => context.setMessageOpen(false)} />
          <aside className="message-center-drawer" aria-label="消息中心（演示）">
            <header className="drawer-header"><div><span>消息中心（演示）</span><h2>{unreadCount} 条未读</h2></div><button type="button" aria-label="关闭消息中心" onClick={() => context.setMessageOpen(false)}><X size={20} aria-hidden="true" /></button></header>
            <div className="message-tabs" role="tablist" aria-label="消息分类">{(["政策预警", "系统通知", "我的任务"] as MessageTab[]).map((tab) => <button type="button" role="tab" aria-selected={context.activeMessageTab === tab} className={context.activeMessageTab === tab ? "is-active" : ""} key={tab} onClick={() => context.setActiveMessageTab(tab)}>{tab}</button>)}</div>
            <div className="message-list">
              {visibleMessages.map((message) => {
                const isRead = context.readMessageIds.includes(message.id);
                return <article className={`message-item${isRead ? " is-read" : ""}`} key={message.id}>
                  <span className="message-dot" aria-hidden="true" />
                  <div><strong>{message.title}</strong><p>{message.detail}</p><small>{message.time}</small></div>
                  <div className="message-item-actions">{message.alertId ? <button type="button" onClick={() => { markMessageRead(message.id); openAlert(message.alertId!); }}>查看详情</button> : null}<button type="button" disabled={isRead} onClick={() => markMessageRead(message.id)}>{isRead ? "已读" : "标为已读"}</button></div>
                </article>;
              })}
            </div>
            <footer className="message-footer"><button type="button" onClick={() => context.setReadMessageIds(messages.map((message) => message.id))}>全部标记为已读</button><button type="button" onClick={() => { context.setMessageOpen(false); context.onNavigate("预警监控"); }}>查看全部消息</button><button type="button" onClick={() => { context.setMessageOpen(false); context.onNavigate("监控规则"); }}><Settings2 size={15} aria-hidden="true" />通知偏好设置</button></footer>
          </aside>
        </div>
      ) : null}

      {selectedRecord ? (
        <div className="drawer-layer" data-testid="warning-detail-drawer">
          <button type="button" className="drawer-backdrop" aria-label="关闭政策预警详情" onClick={() => context.setSelectedAlertId(null)} />
          <aside className="warning-detail-drawer" aria-label="政策预警详情（演示）">
            <header className="drawer-header"><div><span>政策预警详情（演示）</span><h2>{selectedRecord.title}</h2></div><button type="button" aria-label="关闭政策预警详情" onClick={() => context.setSelectedAlertId(null)}><X size={20} aria-hidden="true" /></button></header>
            <div className="warning-detail-content">
              <div className="detail-meta-row"><span className={`risk-badge ${riskClass(selectedRisk)}`}>{selectedRisk}</span><span className="status-pill">{selectedStatus}</span><span>{selectedRecord.field}</span><span>{selectedRecord.region}</span></div>
              <section className="detail-tier"><span>发生了什么</span><h3>政策摘要</h3><p>{selectedRecord.summary}</p><dl><div><dt>发布部门</dt><dd>{selectedRecord.department}</dd></div><div><dt>发布日期</dt><dd>{selectedRecord.publishedAt}</dd></div><div><dt>生效日期</dt><dd>{selectedRecord.effectiveAt}</dd></div><div><dt>负责人</dt><dd>{selectedOwner}</dd></div></dl></section>
              <section className="detail-tier"><span>为什么重要</span><h3>影响与风险依据</h3><p>{selectedRecord.whyImportant}</p><ul>{selectedRecord.riskBasis.map((item) => <li key={item}>{item}</li>)}</ul><div className="ai-judgement"><CircleAlert size={18} aria-hidden="true" /><div><strong>AI 初步判断（演示）</strong><p>{selectedRecord.aiJudgement}</p></div></div></section>
              <section className="detail-tier"><span>下一步做什么</span><h3>关键变化与处理</h3><ul>{selectedRecord.keyChanges.map((item) => <li key={item}>{item}</li>)}</ul><div className="next-task"><ListChecks size={18} aria-hidden="true" /><div><strong>下一项任务</strong><p>{selectedRecord.nextTask}</p></div></div></section>
              <section className="detail-tier"><span>处理链路</span><h3>政策生命周期（演示）</h3><ol className="detail-lifecycle">{selectedRecord.lifecycle.map((item, index) => <li key={item} className={index === 0 ? "is-current" : ""}><i>{index + 1}</i><span>{item}</span></li>)}</ol></section>
              <section className="detail-tier"><span>客户影响</span><h3>关联客户（演示）</h3><p>当前识别到 {selectedRecord.affectedCustomers} 家演示客户可能受到影响。客户名称与真实业务资料未接入。</p></section>
              <section className="detail-tier"><span>来源核验</span><h3>{selectedRecord.sourceName}</h3><p>{selectedRecord.sourceStatus}</p><a href={selectedRecord.sourceUrl} target="_blank" rel="noreferrer"><ExternalLink size={15} aria-hidden="true" />查看来源官网</a></section>
              <section className="detail-tier"><span>专家复核</span><h3>调整风险等级（演示）</h3><div className="expert-review-form"><label>风险等级<select value={selectedRisk} onChange={(event) => context.setRiskOverrides((current) => ({ ...current, [selectedRecord.id]: event.target.value as WarningRisk }))}><option>紧急</option><option>重要</option><option>一般</option></select></label><label>调整依据<textarea rows={3} value={expertReason} placeholder="填写专家调整依据（演示）" onChange={(event) => setExpertReason(event.target.value)} /></label><button type="button" onClick={() => setActiveActionMessage(expertReason.trim() ? "专家风险等级与调整依据已保存为当前演示状态。" : "风险等级已保存为当前演示状态；尚未填写调整依据。")}>保存专家判断</button></div><p>{selectedRecord.expertOpinion}</p></section>
              <section className="detail-tier"><span>处理记录</span><h3>操作轨迹（演示）</h3><ul>{selectedRecord.processingRecord.map((item) => <li key={item}>{item}</li>)}</ul></section>
              <p className="detail-action-feedback" aria-live="polite">{activeActionMessage}</p>
            </div>
            <footer className="detail-footer"><a href={selectedRecord.sourceUrl} target="_blank" rel="noreferrer"><ExternalLink size={15} aria-hidden="true" />查看来源官网</a><button type="button" onClick={() => setActiveActionMessage("已生成政策解读的前端演示反馈，未调用真实 AI。")}>生成解读</button><button type="button" onClick={() => { context.setOwnerOverrides((current) => ({ ...current, [selectedRecord.id]: "王老师（演示）" })); setActiveActionMessage("已指派给王老师（演示）。"); }}>指派负责人</button><button type="button" onClick={() => setActiveActionMessage("已关联演示客户；未读取真实业务资料。")}>关联客户</button><button type="button" onClick={() => setActiveActionMessage("已创建当前页面演示任务。")}>创建任务</button><button type="button" className="is-primary" onClick={() => { context.setStatusOverrides((current) => ({ ...current, [selectedRecord.id]: "已归档" })); setActiveActionMessage("已标记为处理完成并归档（演示）。"); }}>标记已处理</button></footer>
          </aside>
        </div>
      ) : null}
    </>
  );
}
