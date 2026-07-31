"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BellRing,
  Bot,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  Database,
  Ellipsis,
  Eye,
  EyeOff,
  ExternalLink,
  FileCheck2,
  FileText,
  Globe2,
  Landmark,
  Link2,
  Mail,
  MapPin,
  MessageSquareText,
  Package,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Trash2,
  Upload,
  UsersRound,
  Workflow,
} from "lucide-react";
import {
  PolicyWarningMessageButton,
  PolicyWarningOverlays,
  PolicyWarningPanel,
  PolicyWarningProvider,
} from "./policy-warning";

type PageKey = "warning" | "knowledge" | "assistant" | "business" | "reports" | "review";
type PolicyCategory = "集采" | "基药目录" | "医药合规" | "医疗服务价格";
type PolicyKind = "官网政策" | "公司内部资料" | "个人资料";
type PolicyFilterKey = "all" | "official" | "company" | "personal";
type PolicyActionKey = "hide" | "delete";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
};

type ModuleItem = {
  title: string;
  description: string;
  icon: LucideIcon;
};

type PageDefinition = {
  title: string;
  description: string;
  action: string;
  actionIcon: LucideIcon;
  tabs: string[];
  modules: ModuleItem[];
  scope: string[];
};

type PolicyRecord = {
  id: string;
  title: string;
  category: PolicyCategory;
  kind: PolicyKind;
  sourceName: string;
  sourceReference: string;
  sourceUrl?: string;
  documentNo: string;
  publishedAt: string;
  includedAt: string;
  summary: string;
};

const policyFilters: Array<{
  key: PolicyFilterKey;
  label: string;
  kind?: PolicyKind;
}> = [
  { key: "all", label: "全部" },
  { key: "official", label: "官网政策", kind: "官网政策" },
  { key: "company", label: "公司内部资料库", kind: "公司内部资料" },
  { key: "personal", label: "个人资料库", kind: "个人资料" },
];

const policyActionsByKind: Record<PolicyKind, PolicyActionKey[]> = {
  官网政策: ["hide"],
  公司内部资料: ["hide"],
  个人资料: ["hide", "delete"],
};

const policyActionLabels: Record<PolicyActionKey, string> = {
  hide: "手动屏蔽",
  delete: "删除",
};

const assistantFlowSteps = [
  { title: "政策检索", description: "从已纳入的政策与资料中选择依据" },
  { title: "政策解读", description: "整理政策重点与适用范围" },
  { title: "通用 / 专项分析", description: "形成通用影响或专项分析" },
  { title: "发起报告", description: "将结果转入独立的报告生成模块" },
];

const businessReferenceOptions = [
  { id: "customer", title: "客户资料（演示）", description: "业务资料 · 客户" },
  { id: "product", title: "产品资料（演示）", description: "业务资料 · 产品" },
  { id: "region", title: "地区资料（演示）", description: "业务资料 · 地区" },
  { id: "scenario", title: "业务场景资料（演示）", description: "业务资料 · 业务场景" },
];

const navigation: Array<{
  key: PageKey;
  label: string;
  icon: LucideIcon;
}> = [
  { key: "warning", label: "政策预警", icon: BellRing },
  { key: "knowledge", label: "知识数据库", icon: Database },
  { key: "assistant", label: "智能业务助手", icon: Bot },
  { key: "business", label: "业务资料", icon: UsersRound },
  { key: "reports", label: "报告生成", icon: FileText },
  { key: "review", label: "审核与推送", icon: FileCheck2 },
];

const pages: Record<PageKey, PageDefinition> = {
  warning: {
    title: "政策预警",
    description: "发现政策、判断风险、分析影响并推进专家处理",
    action: "监控规则",
    actionIcon: Settings2,
    tabs: ["预警监控", "监控规则"],
    modules: [],
    scope: [],
  },
  knowledge: {
    title: "知识数据库",
    description: "统一承载政策搜集、更新、管理与检索",
    action: "手动刷新",
    actionIcon: RefreshCw,
    tabs: ["政策与资料", "来源与更新"],
    modules: [],
    scope: [],
  },
  assistant: {
    title: "智能业务助手",
    description: "通过流程或对话完成政策检索、解读与分析",
    action: "发起任务",
    actionIcon: Plus,
    tabs: ["流程操作", "对话操作", "通用分析", "专项分析"],
    modules: [
      {
        title: "流程操作",
        description: "沿既定业务闭环处理政策任务",
        icon: Workflow,
      },
      {
        title: "对话操作",
        description: "通过对话发起检索、解读和分析需求",
        icon: MessageSquareText,
      },
      {
        title: "通用分析",
        description: "完成政策解读和通用影响分析",
        icon: Bot,
      },
      {
        title: "专项分析",
        description: "结合客户、产品、地区或业务场景分析",
        icon: Briefcase,
      },
    ],
    scope: ["流程与对话双入口", "政策检索与解读", "通用影响分析", "专项分析"],
  },
  business: {
    title: "业务资料",
    description: "管理专项分析所需的可复用业务资料",
    action: "新增资料",
    actionIcon: Plus,
    tabs: ["客户", "产品", "地区", "业务场景"],
    modules: [
      {
        title: "客户资料",
        description: "专项分析可复用的客户信息",
        icon: Building2,
      },
      {
        title: "产品资料",
        description: "专项分析可复用的产品信息",
        icon: Package,
      },
      {
        title: "地区资料",
        description: "专项分析可复用的地区信息",
        icon: MapPin,
      },
      {
        title: "业务场景",
        description: "专项分析可复用的业务场景信息",
        icon: Briefcase,
      },
    ],
    scope: ["客户资料", "产品资料", "地区资料", "业务场景资料"],
  },
  reports: {
    title: "报告生成",
    description: "独立承载通用政策解读报告与专项分析报告的生成任务",
    action: "生成报告",
    actionIcon: FileText,
    tabs: ["报告", "报告模板"],
    modules: [
      {
        title: "通用政策解读报告",
        description: "生成通用政策解读报告",
        icon: FileText,
      },
      {
        title: "专项分析报告",
        description: "生成结合具体对象或业务场景的专项分析报告",
        icon: Briefcase,
      },
      {
        title: "报告模板",
        description: "公司报告模板与系统通用模板",
        icon: FileCheck2,
      },
      {
        title: "原文出处",
        description: "报告展示所依据的政策及原文出处",
        icon: Link2,
      },
    ],
    scope: ["通用与专项报告", "公司与系统模板", "报告在线查看", "Word 与 PDF 下载"],
  },
  review: {
    title: "审核与推送",
    description: "承载报告生成后的专家审核与正式交付",
    action: "查看报告",
    actionIcon: FileCheck2,
    tabs: ["专家审核", "交付推送"],
    modules: [
      {
        title: "报告在线编辑",
        description: "专家在线修改 AI 生成内容",
        icon: FileText,
      },
      {
        title: "批准或退回",
        description: "专家执行批准或退回",
        icon: ShieldCheck,
      },
      {
        title: "邮件推送",
        description: "审核通过后向人工选择的收件人发送",
        icon: Mail,
      },
      {
        title: "飞书推送",
        description: "审核通过后通过飞书完成交付",
        icon: Send,
      },
    ],
    scope: ["报告在线编辑", "专家批准或退回", "人工选择收件人", "邮件与飞书推送"],
  },
};

const policyRecords: PolicyRecord[] = [
  {
    id: "policy-procurement",
    title: "国家组织药品集中采购政策文件（演示）",
    category: "集采",
    kind: "官网政策",
    sourceName: "来源待接入（演示记录）",
    sourceReference: "将在真实采集后绑定至第一版指定官网中的政策原文页面",
    documentNo: "演示文号〔2026〕01号",
    publishedAt: "2026-07-18",
    includedAt: "2026-07-30",
    summary: "用于演示集中带量采购政策资料的统一收录、检索、详情查看和原文出处追溯。",
  },
  {
    id: "policy-essential-medicine",
    title: "基本药物目录调整工作通知（演示）",
    category: "基药目录",
    kind: "官网政策",
    sourceName: "来源待接入（演示记录）",
    sourceReference: "将在真实采集后绑定至第一版指定官网中的政策原文页面",
    documentNo: "演示文号〔2026〕02号",
    publishedAt: "2026-07-16",
    includedAt: "2026-07-29",
    summary: "用于演示基本药物目录相关政策页面的纳入、统一管理和来源追溯。",
  },
  {
    id: "policy-compliance",
    title: "医药企业合规管理工作指引（演示）",
    category: "医药合规",
    kind: "官网政策",
    sourceName: "来源待接入（演示记录）",
    sourceReference: "将在真实采集后绑定至第一版指定官网中的政策原文页面",
    documentNo: "演示文号〔2026〕03号",
    publishedAt: "2026-07-12",
    includedAt: "2026-07-28",
    summary: "用于演示医药合规政策的检索、内容查看以及与原始来源的对应关系。",
  },
  {
    id: "policy-medical-price",
    title: "医疗服务价格项目管理通知（演示）",
    category: "医疗服务价格",
    kind: "官网政策",
    sourceName: "来源待接入（演示记录）",
    sourceReference: "将在真实采集后绑定至第一版指定官网中的政策原文页面",
    documentNo: "演示文号〔2026〕04号",
    publishedAt: "2026-07-10",
    includedAt: "2026-07-27",
    summary: "用于演示医疗服务价格政策的统一收录、检索、详情和出处查看。",
  },
  {
    id: "internal-procurement",
    title: "集采中选产品续约分析资料（演示）",
    category: "集采",
    kind: "公司内部资料",
    sourceName: "公司内部资料库（演示）",
    sourceReference: "公司内部资料库 / 集采 / 续约分析资料（演示文件）",
    documentNo: "内部资料 V1.0（演示）",
    publishedAt: "2026-07-08",
    includedAt: "2026-07-26",
    summary: "用于演示公司内部集采资料与官方政策在同一知识库中的统一检索和管理。",
  },
  {
    id: "internal-price",
    title: "医疗机构价格申报操作要点（演示）",
    category: "医疗服务价格",
    kind: "公司内部资料",
    sourceName: "公司内部资料库（演示）",
    sourceReference: "公司内部资料库 / 医疗服务价格 / 操作要点（演示文件）",
    documentNo: "内部资料 V1.0（演示）",
    publishedAt: "2026-07-05",
    includedAt: "2026-07-25",
    summary: "用于演示内部政策资料的统一管理、关键词检索和内部文件出处查看。",
  },
  {
    id: "personal-compliance-note",
    title: "医药合规政策学习笔记（演示）",
    category: "医药合规",
    kind: "个人资料",
    sourceName: "个人资料库（演示）",
    sourceReference: "个人资料库 / 医药合规 / 政策学习笔记（演示文件）",
    documentNo: "个人资料 V1.0（演示）",
    publishedAt: "2026-07-04",
    includedAt: "2026-07-24",
    summary: "用于演示个人资料的统一检索、详情查看、手动屏蔽和删除操作。",
  },
];

const knowledgeSources = [
  {
    id: "nmpa",
    name: "国家药品监督管理局",
    url: "https://www.nmpa.gov.cn/",
    kind: "国家政策监管与公共服务",
    includedContent: "政策法规、通知公告及药品监管信息",
    status: "已纳入来源清单",
  },
  {
    id: "nhsa",
    name: "国家医疗保障局",
    url: "http://www.nhsa.gov.cn/",
    kind: "国家政策监管与公共服务",
    includedContent: "医保政策、通知公告及政策解读信息",
    status: "已纳入来源清单",
  },
  {
    id: "national-insurance-service",
    name: "国家医保服务平台",
    url: "https://fuwu.nhsa.gov.cn/nationalHallSt/#/home?code=90000&flag=false&gbFlag=true",
    kind: "国家政策监管与公共服务",
    includedContent: "国家医保公共服务与业务信息",
    status: "已纳入来源清单",
  },
  {
    id: "nhsa-code",
    name: "医保药品分类与代码数据库",
    url: "https://code.nhsa.gov.cn/toMessageListNew.html",
    kind: "国家政策监管与公共服务",
    includedContent: "医保药品分类、代码及相关数据库信息",
    status: "已纳入来源清单",
  },
  {
    id: "ypid",
    name: "国家药品供应保障综合管理信息平台（YPID 数据库）",
    url: "https://cdsip.nhc.gov.cn/index.html",
    kind: "国家政策监管与公共服务",
    includedContent: "药品供应保障及 YPID 数据库信息",
    status: "已纳入来源清单",
  },
  {
    id: "cde",
    name: "国家药品监督管理局药品审评中心",
    url: "https://www.cde.org.cn/",
    kind: "国家政策监管与公共服务",
    includedContent: "药品审评政策、指导原则及通知公告",
    status: "已纳入来源清单",
  },
  {
    id: "gd-hsa",
    name: "广东省医疗保障局",
    url: "http://hsa.gd.gov.cn/",
    kind: "广东省级政府与主管部门",
    includedContent: "广东省医保政策、通知公告及业务信息",
    status: "已纳入来源清单",
  },
  {
    id: "gd-mpa",
    name: "广东省药品监督管理局",
    url: "http://mpa.gd.gov.cn/",
    kind: "广东省级政府与主管部门",
    includedContent: "广东省药品监管政策及通知公告",
    status: "已纳入来源清单",
  },
  {
    id: "gd-hrss",
    name: "广东省人力资源和社会保障厅",
    url: "http://hrss.gd.gov.cn/",
    kind: "广东省级政府与主管部门",
    includedContent: "广东省人力资源和社会保障政策信息",
    status: "已纳入来源清单",
  },
  {
    id: "gd-health",
    name: "广东省卫生健康委员会",
    url: "http://wsjkw.gd.gov.cn/",
    kind: "广东省级政府与主管部门",
    includedContent: "广东省卫生健康政策及通知公告",
    status: "已纳入来源清单",
  },
  {
    id: "gd-drc",
    name: "广东省发展和改革委员会",
    url: "http://drc.gd.gov.cn/",
    kind: "广东省级政府与主管部门",
    includedContent: "广东省发展改革及价格相关政策信息",
    status: "已纳入来源清单",
  },
  {
    id: "gd-government",
    name: "广东省人民政府",
    url: "http://www.gd.gov.cn/",
    kind: "广东省级政府与主管部门",
    includedContent: "广东省政府政策文件及政务公开信息",
    status: "已纳入来源清单",
  },
  {
    id: "gd-procurement-system",
    name: "药品和医用耗材招采管理系统（广东省）",
    url: "http://igi.hsa.gd.gov.cn/tps/tps_public/publicity/listPubonlnPublicityD",
    kind: "药品耗材招采与公共资源交易",
    includedContent: "广东省药品和医用耗材招采公示信息",
    status: "已纳入来源清单",
  },
  {
    id: "gdmede",
    name: "广东省药品交易中心",
    url: "https://www.gdmede.com.cn/",
    kind: "药品耗材招采与公共资源交易",
    includedContent: "广东省药品交易及相关公告信息",
    status: "已纳入来源清单",
  },
  {
    id: "gz-gpo",
    name: "广州药品集团采购平台",
    url: "https://gpo.gzggzy.cn/",
    kind: "药品耗材招采与公共资源交易",
    includedContent: "广州药品集团采购及交易信息",
    status: "已纳入来源清单",
  },
  {
    id: "quanyaowang",
    name: "全药网",
    url: "https://www.szggzy.com/static/index.html",
    kind: "药品耗材招采与公共资源交易",
    includedContent: "药品交易及公共资源相关信息",
    status: "已纳入来源清单",
  },
  {
    id: "gd-public-resource",
    name: "广东省公共资源交易平台 / 广东省公共资源交易中心",
    url: "https://ygp.gdzwfw.gov.cn/ggzy-portal/#/44/index",
    kind: "药品耗材招采与公共资源交易",
    includedContent: "广东省公共资源交易公告及业务信息",
    status: "已纳入来源清单",
  },
  {
    id: "gd-government-procurement",
    name: "广东省政府采购网",
    url: "https://gdgpo.czt.gd.gov.cn/",
    kind: "药品耗材招采与公共资源交易",
    includedContent: "广东省政府采购公告及业务信息",
    status: "已纳入来源清单",
  },
  {
    id: "source-internal",
    name: "公司内部资料库（演示）",
    kind: "内部资料",
    includedContent: "公司已有的四类政策与业务资料",
    status: "已纳入统一管理（演示）",
  },
  {
    id: "source-personal",
    name: "个人资料库（演示）",
    kind: "个人资料",
    includedContent: "当前专家个人保存的政策与业务资料（演示）",
    status: "已纳入统一管理（演示）",
  },
];

const officialSourceCount = knowledgeSources.filter((source) => source.url).length;

const businessAreas = ["集采", "基药目录", "医药合规", "医疗服务价格"];

export default function Home() {
  const [activePage, setActivePage] = useState<PageKey>("warning");
  const [activeTab, setActiveTab] = useState(pages.warning.tabs[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activePolicyFilter, setActivePolicyFilter] = useState<PolicyFilterKey>("all");
  const [selectedPolicyId, setSelectedPolicyId] = useState(policyRecords[0].id);
  const [openPolicyMenuId, setOpenPolicyMenuId] = useState<string | null>(null);
  const [isHiddenSectionOpen, setIsHiddenSectionOpen] = useState(false);
  const [hiddenPolicyIds, setHiddenPolicyIds] = useState<string[]>([]);
  const [deletedPolicyIds, setDeletedPolicyIds] = useState<string[]>([]);
  const [pendingDeletePolicy, setPendingDeletePolicy] = useState<PolicyRecord | null>(null);
  const [policyActionMessage, setPolicyActionMessage] = useState(
    "资料管理操作仅用于本次前端演示，刷新页面后恢复。",
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastManualRefreshAt, setLastManualRefreshAt] = useState("尚未手动刷新");
  const [refreshMessage, setRefreshMessage] = useState("等待专家执行手动刷新。当前仅展示前端演示状态。");
  const [chatDraft, setChatDraft] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "assistant-welcome",
      role: "assistant",
      content: "你好，可以在这里发起政策检索、解读或分析需求。当前仅为前端演示对话。",
    },
  ]);
  const [selectedPolicyReferenceIds, setSelectedPolicyReferenceIds] = useState<string[]>([]);
  const [selectedBusinessReferenceIds, setSelectedBusinessReferenceIds] = useState<string[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  const currentPage = pages[activePage];
  const ActionIcon = currentPage.actionIcon;
  const isWarningPage = activePage === "warning";
  const isKnowledgePage = activePage === "knowledge";
  const isAssistantPage = activePage === "assistant";
  const isSourceTab = isKnowledgePage && activeTab === "来源与更新";
  const activeTabIndex = Math.max(currentPage.tabs.indexOf(activeTab), 0);

  const visiblePolicyRecords = useMemo(
    () =>
      policyRecords.filter(
        (policy) => !hiddenPolicyIds.includes(policy.id) && !deletedPolicyIds.includes(policy.id),
      ),
    [deletedPolicyIds, hiddenPolicyIds],
  );

  const hiddenPolicyRecords = useMemo(
    () =>
      policyRecords.filter(
        (policy) => hiddenPolicyIds.includes(policy.id) && !deletedPolicyIds.includes(policy.id),
      ),
    [deletedPolicyIds, hiddenPolicyIds],
  );

  const filteredPolicies = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("zh-CN");
    const activeFilter = policyFilters.find((filter) => filter.key === activePolicyFilter);

    return visiblePolicyRecords.filter((policy) => {
      const matchesFilter = !activeFilter?.kind || policy.kind === activeFilter.kind;
      const matchesSearch =
        !query ||
        [
          policy.title,
          policy.category,
          policy.kind,
          policy.sourceName,
          policy.sourceReference,
          policy.documentNo,
          policy.summary,
        ]
          .join(" ")
          .toLocaleLowerCase("zh-CN")
          .includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [activePolicyFilter, searchQuery, visiblePolicyRecords]);

  const filteredKnowledgeSources = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("zh-CN");

    if (!query) {
      return knowledgeSources;
    }

    return knowledgeSources.filter((source) =>
      [source.name, source.url ?? "", source.kind, source.includedContent]
        .join(" ")
        .toLocaleLowerCase("zh-CN")
        .includes(query),
    );
  }, [searchQuery]);

  const selectedPolicy =
    filteredPolicies.find((policy) => policy.id === selectedPolicyId) ??
    filteredPolicies[0] ??
    null;

  useEffect(() => {
    const dialog = deleteDialogRef.current;

    if (!dialog) {
      return;
    }

    if (pendingDeletePolicy && !dialog.open) {
      dialog.showModal();
    } else if (!pendingDeletePolicy && dialog.open) {
      dialog.close();
    }
  }, [pendingDeletePolicy]);

  function selectPage(key: PageKey) {
    setActivePage(key);
    setActiveTab(pages[key].tabs[0]);
    setSearchQuery("");
    setOpenPolicyMenuId(null);
  }

  function selectTab(tabName: string) {
    setActiveTab(tabName);
    setSearchQuery("");
    setOpenPolicyMenuId(null);
  }

  function selectPolicyFilter(filterKey: PolicyFilterKey) {
    setActivePolicyFilter(filterKey);
    setOpenPolicyMenuId(null);
  }

  function handlePolicyAction(policy: PolicyRecord, action: PolicyActionKey) {
    if (!policyActionsByKind[policy.kind].includes(action)) {
      return;
    }

    if (action === "delete") {
      setPendingDeletePolicy(policy);
      setOpenPolicyMenuId(null);
      return;
    } else {
      setHiddenPolicyIds((current) =>
        current.includes(policy.id) ? current : [...current, policy.id],
      );
      setPolicyActionMessage(`已手动屏蔽“${policy.title}”（前端演示，刷新页面后恢复）。`);
    }

    setSelectedPolicyReferenceIds((current) => current.filter((id) => id !== policy.id));
    setOpenPolicyMenuId(null);
  }

  function restoreHiddenPolicy(policy: PolicyRecord) {
    setHiddenPolicyIds((current) => current.filter((id) => id !== policy.id));
    setPolicyActionMessage(`已取消屏蔽“${policy.title}”。`);
    setOpenPolicyMenuId(null);
  }

  function confirmPolicyDeletion() {
    if (!pendingDeletePolicy || pendingDeletePolicy.kind !== "个人资料") {
      setPendingDeletePolicy(null);
      return;
    }

    setDeletedPolicyIds((current) => [...current, pendingDeletePolicy.id]);
    setHiddenPolicyIds((current) => current.filter((id) => id !== pendingDeletePolicy.id));
    setSelectedPolicyReferenceIds((current) =>
      current.filter((id) => id !== pendingDeletePolicy.id),
    );
    setPolicyActionMessage(
      `已删除“${pendingDeletePolicy.title}”，本次演示中无法找回。刷新页面会重置演示数据。`,
    );
    setPendingDeletePolicy(null);
  }

  function togglePolicyReference(policyId: string) {
    setSelectedPolicyReferenceIds((current) =>
      current.includes(policyId)
        ? current.filter((id) => id !== policyId)
        : [...current, policyId],
    );
  }

  function toggleBusinessReference(referenceId: string) {
    setSelectedBusinessReferenceIds((current) =>
      current.includes(referenceId)
        ? current.filter((id) => id !== referenceId)
        : [...current, referenceId],
    );
  }

  function handleChatSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = chatDraft.trim();

    if (!message) {
      return;
    }

    setChatMessages((current) => [
      ...current,
      { id: `user-${current.length}`, role: "user", content: message },
      {
        id: `assistant-${current.length + 1}`,
        role: "assistant",
        content: "已记录你的需求。当前仅演示对话交互，尚未连接真实 AI、政策检索或分析服务。",
      },
    ]);
    setChatDraft("");
  }

  function handleManualRefresh() {
    if (!isKnowledgePage || isRefreshing) {
      return;
    }

    setIsRefreshing(true);
    setRefreshMessage(`正在检查 ${officialSourceCount} 个指定官网并同步资料清单（演示）…`);

    window.setTimeout(() => {
      const refreshedAt = new Intl.DateTimeFormat("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());

      setLastManualRefreshAt(`今天 ${refreshedAt}`);
      setRefreshMessage("手动刷新已完成，当前演示数据无新增内容。");
      setIsRefreshing(false);
    }, 900);
  }

  return (
    <PolicyWarningProvider
      onNavigate={(tab) => {
        setActivePage("warning");
        setActiveTab(tab);
        setSearchQuery("");
      }}
    >
      <main className="app-shell">
      <aside className="sidebar" aria-label="主导航">
        <div className="brand-card">
          <span className="brand-mark" aria-hidden="true">
            <Landmark size={20} strokeWidth={1.8} />
          </span>
          <span className="brand-copy">
            <small>内部业务系统</small>
            <strong>医药咨询AI中台</strong>
          </span>
          <ChevronDown className="brand-chevron" size={16} aria-hidden="true" />
        </div>

        <div className="nav-group">
          <p className="nav-label">核心工作区</p>
          <nav className="nav-list">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = item.key === activePage;

              return (
                <button
                  type="button"
                  key={item.key}
                  className={`nav-item${isActive ? " is-active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                  data-testid={`nav-${item.key}`}
                  onClick={() => selectPage(item.key)}
                >
                  <Icon size={19} strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-divider" />

        <div className="business-scope">
          <p className="nav-label">第一版业务范围</p>
          <ul>
            {businessAreas.map((area) => (
              <li key={area}>
                <CheckCircle2 size={15} strokeWidth={1.8} aria-hidden="true" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="sidebar-footnote">
          <ShieldCheck size={18} strokeWidth={1.7} aria-hidden="true" />
          <div>
            <strong>专家审核后交付</strong>
            <span>未经批准不得正式推送</span>
          </div>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="topbar-product">
            <span className="topbar-dot" />
            <span>医药 · 医保 · 医疗政策</span>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={20} strokeWidth={1.7} aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                aria-label={
                  isWarningPage
                    ? "搜索政策预警"
                    : isSourceTab
                      ? "搜索指定官网与内部来源"
                      : "搜索政策与资料"
                }
                placeholder={
                  isWarningPage
                    ? "搜索政策名称、发布部门或业务领域…"
                    : isSourceTab
                      ? "搜索指定官网名称或网址…"
                      : "搜索政策标题、来源或业务类别…"
                }
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                data-testid="policy-search"
              />
              <span className="shortcut" aria-hidden="true">⌘</span>
              <span className="shortcut" aria-hidden="true">K</span>
            </label>
            <PolicyWarningMessageButton />
          </div>
        </header>

        <div className="content-area">
          <section className="page-heading">
            <div>
              <p className="eyebrow">医药咨询AI中台</p>
              <h1>{currentPage.title}</h1>
              <p className="page-description">{currentPage.description}</p>
            </div>
            <button
              type="button"
              className={`primary-action${isKnowledgePage || isWarningPage ? " is-enabled" : ""}`}
              aria-label={
                isKnowledgePage
                  ? isRefreshing
                    ? "正在手动刷新政策资料"
                    : "手动刷新政策资料"
                  : isWarningPage
                    ? "打开政策预警监控规则"
                  : `${currentPage.action}，功能将在后续步骤接入`
              }
              aria-busy={isKnowledgePage ? isRefreshing : undefined}
              data-testid={
                isKnowledgePage
                  ? "manual-refresh"
                  : isWarningPage
                    ? "warning-monitor-rules-action"
                    : undefined
              }
              onClick={
                isKnowledgePage
                  ? handleManualRefresh
                  : isWarningPage
                    ? () => selectTab("监控规则")
                    : undefined
              }
            >
              <ActionIcon size={20} strokeWidth={1.7} aria-hidden="true" />
              <span>{isKnowledgePage && isRefreshing ? "刷新中…" : currentPage.action}</span>
            </button>
          </section>

          <div className="tabs" role="tablist" aria-label={`${currentPage.title}页面分区`}>
            {currentPage.tabs.map((tabName, tabIndex) => {
              const isActive = tabName === activeTab;
              return (
                <button
                  type="button"
                  role="tab"
                  key={tabName}
                  id={`${activePage}-tab-${tabIndex}`}
                  className={`tab-button${isActive ? " is-active" : ""}`}
                  aria-selected={isActive}
                  aria-controls={`${activePage}-panel-${tabIndex}`}
                  onClick={() => selectTab(tabName)}
                >
                  {tabName}
                </button>
              );
            })}
          </div>

          <section
            className={`dashboard-grid${isAssistantPage || isWarningPage ? " assistant-layout" : ""}`}
            role="tabpanel"
            id={`${activePage}-panel-${activeTabIndex}`}
            aria-labelledby={`${activePage}-tab-${activeTabIndex}`}
          >
            {isWarningPage ? (
              <PolicyWarningPanel activeTab={activeTab} searchQuery={searchQuery} />
            ) : isKnowledgePage ? (
              activeTab === "政策与资料" ? (
                <>
                  <article className="content-card main-card knowledge-list-card">
                    <div className="card-heading policy-heading">
                      <div>
                        <span className="card-kicker">统一管理与检索</span>
                        <h2>政策与资料</h2>
                      </div>
                      <span className="result-count">演示数据 · 共 {filteredPolicies.length} 条</span>
                    </div>

                    <div className="policy-filters" aria-label="资料来源筛选">
                      {policyFilters.map((filter) => {
                        const filterCount = filter.kind
                          ? visiblePolicyRecords.filter((policy) => policy.kind === filter.kind).length
                          : visiblePolicyRecords.length;
                        const isActive = activePolicyFilter === filter.key;

                        return (
                          <button
                            type="button"
                            key={filter.key}
                            className={`policy-filter${isActive ? " is-active" : ""}`}
                            aria-pressed={isActive}
                            data-testid={`policy-filter-${filter.key}`}
                            onClick={() => selectPolicyFilter(filter.key)}
                          >
                            <span>{filter.label}</span>
                            <small>{filterCount}</small>
                          </button>
                        );
                      })}
                    </div>

                    <p className="policy-action-feedback" aria-live="polite">
                      {policyActionMessage}
                    </p>

                    {filteredPolicies.length > 0 ? (
                      <div className="knowledge-list" data-testid="policy-list">
                        {filteredPolicies.map((policy) => {
                          const isSelected = selectedPolicy?.id === policy.id;

                          return (
                            <div
                              className={`knowledge-row${isSelected ? " is-active" : ""}`}
                              key={policy.id}
                            >
                              <button
                                type="button"
                                className="knowledge-row-main"
                                aria-pressed={isSelected}
                                data-testid={`policy-row-${policy.id}`}
                                onClick={() => {
                                  setSelectedPolicyId(policy.id);
                                  setOpenPolicyMenuId(null);
                                }}
                              >
                                <span className="knowledge-row-icon" aria-hidden="true">
                                  {policy.kind === "官网政策" ? (
                                    <Globe2 size={19} strokeWidth={1.65} />
                                  ) : policy.kind === "个人资料" ? (
                                    <UsersRound size={19} strokeWidth={1.65} />
                                  ) : (
                                    <Upload size={19} strokeWidth={1.65} />
                                  )}
                                </span>
                                <span className="knowledge-row-copy">
                                  <strong>{policy.title}</strong>
                                  <span>{policy.category} · {policy.kind} · {policy.sourceName}</span>
                                </span>
                                <span className="knowledge-row-side">
                                  <span>{policy.publishedAt}</span>
                                  <small>查看详情与出处</small>
                                </span>
                              </button>

                              <div className="policy-menu-wrap">
                                <button
                                  type="button"
                                  className="policy-menu-trigger"
                                  aria-label={`${policy.title}的更多操作`}
                                  aria-haspopup="menu"
                                  aria-expanded={openPolicyMenuId === policy.id}
                                  aria-controls={`policy-menu-${policy.id}`}
                                  data-testid={`policy-actions-${policy.id}`}
                                  onClick={() =>
                                    setOpenPolicyMenuId((current) =>
                                      current === policy.id ? null : policy.id,
                                    )
                                  }
                                >
                                  <Ellipsis size={20} strokeWidth={1.8} aria-hidden="true" />
                                </button>

                                {openPolicyMenuId === policy.id ? (
                                  <div
                                    className="policy-action-menu"
                                    id={`policy-menu-${policy.id}`}
                                    role="menu"
                                  >
                                    {policyActionsByKind[policy.kind].map((action) => {
                                      const MenuIcon = action === "delete" ? Trash2 : EyeOff;

                                      return (
                                        <button
                                          type="button"
                                          role="menuitem"
                                          key={action}
                                          className={action === "delete" ? "is-danger" : undefined}
                                          onClick={() => handlePolicyAction(policy, action)}
                                        >
                                          <MenuIcon size={16} strokeWidth={1.7} aria-hidden="true" />
                                          {policyActionLabels[action]}
                                        </button>
                                      );
                                    })}
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="empty-state" role="status">
                        <Search size={22} strokeWidth={1.6} aria-hidden="true" />
                        <div>
                          <strong>未找到匹配内容</strong>
                          <p>请调整顶部搜索关键词后重试。</p>
                        </div>
                      </div>
                    )}

                    {hiddenPolicyRecords.length > 0 ? (
                      <section
                        className="hidden-policy-section"
                        data-testid="hidden-policy-section"
                      >
                        <button
                          type="button"
                          className="hidden-policy-toggle"
                          aria-expanded={isHiddenSectionOpen}
                          aria-controls="hidden-policy-list"
                          data-testid="hidden-policy-toggle"
                          onClick={() => {
                            setIsHiddenSectionOpen((current) => !current);
                            setOpenPolicyMenuId(null);
                          }}
                        >
                          <span className="hidden-policy-toggle-copy">
                            <span className="hidden-policy-toggle-icon" aria-hidden="true">
                              <EyeOff size={19} strokeWidth={1.7} />
                            </span>
                            <span>
                              <strong>已隐藏</strong>
                              <small>{hiddenPolicyRecords.length} 条政策与资料</small>
                            </span>
                          </span>
                          <ChevronDown
                            className={`hidden-policy-chevron${isHiddenSectionOpen ? " is-open" : ""}`}
                            size={18}
                            strokeWidth={1.7}
                            aria-hidden="true"
                          />
                        </button>

                        {isHiddenSectionOpen ? (
                          <div
                            className="hidden-policy-list"
                            id="hidden-policy-list"
                            role="region"
                            aria-label="已隐藏的政策与资料"
                          >
                            {hiddenPolicyRecords.map((policy) => (
                              <div
                                className="knowledge-row is-hidden"
                                key={policy.id}
                                data-testid={`hidden-policy-row-${policy.id}`}
                              >
                                <div className="knowledge-row-static">
                                  <span
                                    className="knowledge-row-icon hidden-state-icon"
                                    aria-hidden="true"
                                  >
                                    <EyeOff size={19} strokeWidth={1.7} />
                                  </span>
                                  <span className="knowledge-row-copy">
                                    <strong>{policy.title}</strong>
                                    <span>{policy.category} · {policy.kind} · 已隐藏</span>
                                  </span>
                                  <span className="knowledge-row-side">
                                    <span>{policy.publishedAt}</span>
                                    <small className="hidden-state-label">已隐藏</small>
                                  </span>
                                </div>

                                <div className="policy-menu-wrap">
                                  <button
                                    type="button"
                                    className="policy-menu-trigger"
                                    aria-label={`${policy.title}的隐藏资料操作`}
                                    aria-haspopup="menu"
                                    aria-expanded={openPolicyMenuId === `hidden-${policy.id}`}
                                    aria-controls={`hidden-policy-menu-${policy.id}`}
                                    data-testid={`hidden-policy-actions-${policy.id}`}
                                    onClick={() =>
                                      setOpenPolicyMenuId((current) =>
                                        current === `hidden-${policy.id}` ? null : `hidden-${policy.id}`,
                                      )
                                    }
                                  >
                                    <Ellipsis size={20} strokeWidth={1.8} aria-hidden="true" />
                                  </button>

                                  {openPolicyMenuId === `hidden-${policy.id}` ? (
                                    <div
                                      className="policy-action-menu hidden-policy-menu"
                                      id={`hidden-policy-menu-${policy.id}`}
                                      role="menu"
                                    >
                                      <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => restoreHiddenPolicy(policy)}
                                      >
                                        <Eye size={16} strokeWidth={1.7} aria-hidden="true" />
                                        取消屏蔽
                                      </button>
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </section>
                    ) : null}
                  </article>

                  <aside className="content-card detail-card" aria-label="政策详情与原文出处">
                    <div className="card-heading compact">
                      <div>
                        <span className="card-kicker">当前选中</span>
                        <h2>政策详情</h2>
                      </div>
                    </div>

                    {selectedPolicy ? (
                      <div className="policy-detail" data-testid="policy-detail">
                        <p className="detail-category">{selectedPolicy.category} · {selectedPolicy.kind}</p>
                        <h3>{selectedPolicy.title}</h3>
                        <p className="detail-summary">{selectedPolicy.summary}</p>

                        <dl className="detail-meta">
                          <div>
                            <dt>文号 / 版本</dt>
                            <dd>{selectedPolicy.documentNo}</dd>
                          </div>
                          <div>
                            <dt>发布日期</dt>
                            <dd>{selectedPolicy.publishedAt}</dd>
                          </div>
                          <div>
                            <dt>纳入时间</dt>
                            <dd>{selectedPolicy.includedAt}</dd>
                          </div>
                        </dl>

                        <div className="origin-card">
                          <Link2 size={19} strokeWidth={1.65} aria-hidden="true" />
                          <div>
                            <span>原文出处</span>
                            <strong>{selectedPolicy.sourceName}</strong>
                            <p>{selectedPolicy.sourceReference}</p>
                            {selectedPolicy.sourceUrl ? (
                              <a
                                className="origin-link"
                                href={selectedPolicy.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <ExternalLink size={15} strokeWidth={1.7} aria-hidden="true" />
                                访问指定官网
                              </a>
                            ) : null}
                          </div>
                        </div>

                        <p className="demo-note">
                          当前为前端演示记录；官网政策尚未接入真实采集，资料管理操作刷新页面后恢复。
                        </p>
                      </div>
                    ) : (
                      <div className="empty-state compact" role="status">
                        <FileText size={22} strokeWidth={1.6} aria-hidden="true" />
                        <div>
                          <strong>暂无可查看内容</strong>
                          <p>调整搜索关键词后选择一条资料。</p>
                        </div>
                      </div>
                    )}
                  </aside>
                </>
              ) : (
                <>
                  <article className="content-card main-card source-list-card">
                    <div className="card-heading">
                      <div>
                        <span className="card-kicker">已纳入来源</span>
                        <h2>来源与站内政策页面</h2>
                      </div>
                      <span className="result-count">
                        共 {filteredKnowledgeSources.length} 项 · {officialSourceCount} 个指定官网
                      </span>
                    </div>

                    {filteredKnowledgeSources.length > 0 ? (
                      <div className="source-list" data-testid="source-list">
                        {filteredKnowledgeSources.map((source) => (
                          <section className="source-row" key={source.id}>
                            <span className="source-row-icon" aria-hidden="true">
                              {source.url ? (
                                <Globe2 size={20} strokeWidth={1.65} />
                              ) : source.id === "source-personal" ? (
                                <UsersRound size={20} strokeWidth={1.65} />
                              ) : (
                                <Database size={20} strokeWidth={1.65} />
                              )}
                            </span>
                            <div className="source-row-copy">
                              <span>{source.kind}</span>
                              <h3>{source.name}</h3>
                              <p>{source.includedContent}</p>
                              {source.url ? <p className="source-url">{source.url}</p> : null}
                            </div>
                            <div className="source-actions">
                              <span className="source-status">
                                <CheckCircle2 size={15} strokeWidth={1.8} aria-hidden="true" />
                                {source.status}
                              </span>
                              {source.url ? (
                                <a
                                  className="source-link"
                                  href={source.url}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <ExternalLink size={15} strokeWidth={1.7} aria-hidden="true" />
                                  打开官网
                                </a>
                              ) : null}
                            </div>
                          </section>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-state" role="status">
                        <Search size={22} strokeWidth={1.6} aria-hidden="true" />
                        <div>
                          <strong>未找到匹配来源</strong>
                          <p>请调整顶部搜索关键词后重试。</p>
                        </div>
                      </div>
                    )}
                  </article>

                  <aside className="content-card update-card">
                    <div className="card-heading compact">
                      <div>
                        <span className="card-kicker">更新状态</span>
                        <h2>政策监测</h2>
                      </div>
                    </div>

                    <div className="monitor-summary">
                      <span className="monitor-dot" aria-hidden="true" />
                      <div>
                        <strong>定期自动监测（演示）</strong>
                        <p>仅展示已确认的监测状态，不连接真实定时任务。</p>
                      </div>
                    </div>

                    <dl className="update-meta">
                      <div>
                        <dt>自动监测</dt>
                        <dd>{officialSourceCount} 个指定官网（演示）</dd>
                      </div>
                      <div>
                        <dt>资料库</dt>
                        <dd>1 个公司内部资料库、1 个个人资料库（演示）</dd>
                      </div>
                      <div>
                        <dt>最近手动刷新</dt>
                        <dd>{lastManualRefreshAt}</dd>
                      </div>
                    </dl>

                    <div className="refresh-feedback" aria-live="polite">
                      <RefreshCw size={18} strokeWidth={1.65} aria-hidden="true" />
                      <p>{refreshMessage}</p>
                    </div>

                    <div className="scope-note source-scope-note">
                      <ShieldCheck size={20} strokeWidth={1.6} aria-hidden="true" />
                      <p>只展示指定官网、公司内部资料及个人资料，不包含自主发现其他政策来源。</p>
                    </div>
                  </aside>
                </>
              )
            ) : isAssistantPage ? (
              activeTab === "流程操作" ? (
                <article className="content-card assistant-card" data-testid="assistant-flow">
                  <div className="card-heading">
                    <div>
                      <span className="card-kicker">流程文档（演示）</span>
                      <h2>政策任务处理流程</h2>
                    </div>
                    <span className="result-count">4 个环节</span>
                  </div>

                  <div className="assistant-section-intro">
                    <BookOpen size={20} strokeWidth={1.65} aria-hidden="true" />
                    <p>按已确认的任务链路展示处理顺序，当前不执行真实任务。</p>
                  </div>

                  <ol className="workflow-map">
                    {assistantFlowSteps.map((step, index) => (
                      <li key={step.title}>
                        <span className="workflow-index">{String(index + 1).padStart(2, "0")}</span>
                        <div>
                          <strong>{step.title}</strong>
                          <p>{step.description}</p>
                        </div>
                        {index < assistantFlowSteps.length - 1 ? (
                          <ArrowRight className="workflow-arrow" size={20} aria-hidden="true" />
                        ) : null}
                      </li>
                    ))}
                  </ol>

                  <div className="assistant-boundary-note">
                    <ShieldCheck size={19} strokeWidth={1.6} aria-hidden="true" />
                    <p>报告仍在独立模块生成，并须经过专家审核后才能推送。</p>
                  </div>
                </article>
              ) : activeTab === "对话操作" ? (
                <article className="content-card assistant-card" data-testid="assistant-chat">
                  <div className="card-heading">
                    <div>
                      <span className="card-kicker">Chatbot（演示）</span>
                      <h2>对话操作</h2>
                    </div>
                    <span className="result-count">未连接真实 AI</span>
                  </div>

                  <div className="chat-shell">
                    <div className="chat-log" role="log" aria-live="polite" aria-label="对话记录">
                      {chatMessages.map((message) => (
                        <div
                          className={`chat-message ${message.role}`}
                          key={message.id}
                        >
                          <span>{message.role === "assistant" ? "智能助手" : "你"}</span>
                          <p>{message.content}</p>
                        </div>
                      ))}
                    </div>

                    <form className="chat-composer" onSubmit={handleChatSubmit}>
                      <label className="visually-hidden" htmlFor="assistant-chat-input">
                        输入政策检索、解读或分析需求
                      </label>
                      <textarea
                        id="assistant-chat-input"
                        rows={2}
                        value={chatDraft}
                        placeholder="输入政策检索、解读或分析需求…"
                        onChange={(event) => setChatDraft(event.target.value)}
                      />
                      <button type="submit" disabled={!chatDraft.trim()}>
                        <Send size={18} strokeWidth={1.7} aria-hidden="true" />
                        发送
                      </button>
                    </form>
                  </div>

                  <p className="assistant-demo-note">
                    发送后只展示预设的前端反馈，不会调用知识数据库或外部 AI 服务。
                  </p>
                </article>
              ) : activeTab === "通用分析" ? (
                <article
                  className="content-card assistant-card"
                  data-testid="assistant-general-analysis"
                >
                  <div className="card-heading">
                    <div>
                      <span className="card-kicker">引用来源（演示）</span>
                      <h2>通用分析</h2>
                    </div>
                    <span className="result-count" aria-live="polite">
                      已选择 {selectedPolicyReferenceIds.length + selectedBusinessReferenceIds.length} 项
                    </span>
                  </div>

                  <div className="reference-grid">
                    <fieldset className="reference-panel">
                      <legend>
                        <BookOpen size={18} strokeWidth={1.65} aria-hidden="true" />
                        政策与资料
                      </legend>
                      <p className="reference-description">引用知识数据库当前可用的演示记录</p>
                      <div className="reference-options">
                        {visiblePolicyRecords.map((policy) => (
                          <label className="reference-option" key={policy.id}>
                            <input
                              type="checkbox"
                              checked={selectedPolicyReferenceIds.includes(policy.id)}
                              onChange={() => togglePolicyReference(policy.id)}
                            />
                            <span>
                              <strong>{policy.title}</strong>
                              <small>{policy.category} · {policy.kind}</small>
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <fieldset className="reference-panel">
                      <legend>
                        <Database size={18} strokeWidth={1.65} aria-hidden="true" />
                        业务资料
                      </legend>
                      <p className="reference-description">引用业务资料中的四类演示内容</p>
                      <div className="reference-options">
                        {businessReferenceOptions.map((reference) => (
                          <label className="reference-option" key={reference.id}>
                            <input
                              type="checkbox"
                              checked={selectedBusinessReferenceIds.includes(reference.id)}
                              onChange={() => toggleBusinessReference(reference.id)}
                            />
                            <span>
                              <strong>{reference.title}</strong>
                              <small>{reference.description}</small>
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>

                  <div className="analysis-reference-summary">
                    <Link2 size={19} strokeWidth={1.65} aria-hidden="true" />
                    <div>
                      <strong>引用选择仅作界面演示</strong>
                      <p>当前不会跨模块读取真实资料，也不会生成真实分析结果。</p>
                    </div>
                  </div>
                </article>
              ) : (
                <article
                  className="content-card assistant-card"
                  data-testid="assistant-special-analysis"
                >
                  <div className="card-heading">
                    <div>
                      <span className="card-kicker">可选分区</span>
                      <h2>专项分析</h2>
                    </div>
                    <span className="result-count">演示框架</span>
                  </div>

                  <div className="special-analysis-frame">
                    <span className="module-icon" aria-hidden="true">
                      <Briefcase size={22} strokeWidth={1.65} />
                    </span>
                    <div>
                      <h3>结合具体对象或业务场景开展分析</h3>
                      <p>支持客户、产品、地区或业务场景四类方向；详细资料选择与分析结果按后续步骤接入。</p>
                    </div>
                  </div>

                  <div className="assistant-boundary-note">
                    <ShieldCheck size={19} strokeWidth={1.6} aria-hidden="true" />
                    <p>本轮只补齐专项分析的可选分区，不新增未确认的输入字段或分析流程。</p>
                  </div>
                </article>
              )
            ) : (
              <>
                <article className="content-card main-card">
                  <div className="card-heading">
                    <div>
                      <span className="card-kicker">当前分区</span>
                      <h2>{activeTab}</h2>
                    </div>
                  </div>

                  <div className="module-grid">
                    {currentPage.modules.map((module) => {
                      const Icon = module.icon;
                      return (
                        <section className="module-card" key={module.title}>
                          <span className="module-icon" aria-hidden="true">
                            <Icon size={21} strokeWidth={1.65} />
                          </span>
                          <div>
                            <h3>{module.title}</h3>
                            <p>{module.description}</p>
                          </div>
                        </section>
                      );
                    })}
                  </div>
                </article>

                <aside className="content-card scope-card">
                  <div className="card-heading compact">
                    <div>
                      <span className="card-kicker">已确认范围</span>
                      <h2>本页包含</h2>
                    </div>
                  </div>

                  <ul className="scope-list">
                    {currentPage.scope.map((item, index) => (
                      <li key={item}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <strong>{item}</strong>
                      </li>
                    ))}
                  </ul>

                  <div className="scope-note">
                    <ShieldCheck size={20} strokeWidth={1.6} aria-hidden="true" />
                    <p>本功能区仍停留在第 1 步页面框架，业务能力按后续步骤接入。</p>
                  </div>
                </aside>
              </>
            )}
          </section>
        </div>
      </section>

      <dialog
        ref={deleteDialogRef}
        className="delete-confirm-dialog"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        onCancel={(event) => {
          event.preventDefault();
          setPendingDeletePolicy(null);
        }}
      >
        {pendingDeletePolicy ? (
          <div className="delete-dialog-content">
            <span className="delete-dialog-icon" aria-hidden="true">
              <Trash2 size={22} strokeWidth={1.7} />
            </span>
            <div>
              <span className="card-kicker">个人资料删除确认</span>
              <h2 id="delete-dialog-title">确认删除个人资料？</h2>
              <p id="delete-dialog-description">
                删除“{pendingDeletePolicy.title}”后无法找回。
              </p>
              <p className="delete-dialog-demo-note">
                当前为前端演示页面，刷新页面会重置演示数据。
              </p>
            </div>

            <div className="delete-dialog-actions">
              <button
                type="button"
                className="dialog-secondary-action"
                autoFocus
                onClick={() => setPendingDeletePolicy(null)}
              >
                取消
              </button>
              <button
                type="button"
                className="dialog-primary-action"
                onClick={confirmPolicyDeletion}
              >
                <Trash2 size={17} strokeWidth={1.7} aria-hidden="true" />
                确认删除
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
        <PolicyWarningOverlays />
      </main>
    </PolicyWarningProvider>
  );
}
