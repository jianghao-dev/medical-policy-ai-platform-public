import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the confirmed desktop shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>医药咨询AI中台<\/title>/i);
  assert.match(html, /政策预警/);
  assert.match(html, /知识数据库/);
  assert.doesNotMatch(html, /政策知识库/);
  assert.match(html, /智能业务助手/);
  assert.match(html, /业务资料/);
  assert.match(html, /报告生成/);
  assert.match(html, /审核与推送/);
  assert.doesNotMatch(html, /报告、审核与推送/);
  assert.match(html, /集采/);
  assert.match(html, /医疗服务价格/);
  assert.ok(html.indexOf("政策预警") < html.indexOf("知识数据库"));
  assert.doesNotMatch(html, /Your site is taking shape/);
});

test("server-renders policy warning as the default work area", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /data-testid="policy-alert-page"/);
  assert.match(html, /紧急预警（演示）/);
  assert.match(html, /今日新增/);
  assert.match(html, /高风险预警/);
  assert.match(html, /即将生效/);
  assert.match(html, /待专家审核/);
  assert.match(html, /已处理/);
  assert.match(html, /来源异常/);
  assert.match(html, /政策预警趋势/);
  assert.match(html, /领域分布/);
  assert.match(html, /政策预警列表/);
  assert.match(html, /data-testid="message-center-trigger"/);
  assert.match(html, />8<\/span>/);
  assert.match(html, /所有指标、预警、风险判断、客户影响与处理结果均为前端演示数据/);
});

test("keeps the renamed knowledge database content available behind its navigation", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  assert.match(page, /\{ key: "knowledge", label: "知识数据库", icon: Database \}/);
  assert.match(page, /title: "知识数据库"/);
  assert.doesNotMatch(page, /政策知识库/);
  assert.match(page, /政策与资料/);
  assert.match(page, /国家组织药品集中采购政策文件（演示）/);
  assert.match(page, /集采中选产品续约分析资料（演示）/);
  assert.match(page, /医药合规政策学习笔记（演示）/);
  assert.match(page, /原文出处/);
});

test("keeps the confirmed first official-source list unique and demonstrable", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const sourceListStart = page.indexOf("const knowledgeSources = [");
  const sourceListEnd = page.indexOf("\n];", sourceListStart);

  assert.notEqual(sourceListStart, -1);
  assert.notEqual(sourceListEnd, -1);

  const sourceList = page.slice(sourceListStart, sourceListEnd);
  const urls = [...sourceList.matchAll(/url: "([^"]+)"/g)].map((match) => match[1]);

  assert.equal(urls.length, 18);
  assert.equal(new Set(urls).size, 18);
  assert.equal(urls.filter((url) => url === "https://www.gdmede.com.cn/").length, 1);
  assert.equal(
    urls.filter((url) => url === "https://ygp.gdzwfw.gov.cn/ggzy-portal/#/44/index").length,
    1,
  );
  assert.match(sourceList, /国家药品监督管理局/);
  assert.match(sourceList, /广东省公共资源交易平台 \/ 广东省公共资源交易中心/);
  assert.match(sourceList, /公司内部资料库（演示）/);
  assert.match(sourceList, /个人资料库（演示）/);
  assert.equal((sourceList.match(/name: "公司内部资料库（演示）"/g) ?? []).length, 1);
  assert.equal((sourceList.match(/name: "个人资料库（演示）"/g) ?? []).length, 1);
  assert.doesNotMatch(page, /指定官网 [AB]/);
  assert.match(page, /target="_blank"/);
  assert.match(page, /rel="noreferrer"/);
  assert.match(page, /\{officialSourceCount\} 个指定官网（演示）/);
  assert.match(page, /1 个公司内部资料库、1 个个人资料库（演示）/);
});

test("implements the four policy filters and source-specific demo actions", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  assert.match(page, /\{ key: "all", label: "全部" \}/);
  assert.match(page, /\{ key: "official", label: "官网政策", kind: "官网政策" \}/);
  assert.match(page, /\{ key: "company", label: "公司内部资料库", kind: "公司内部资料" \}/);
  assert.match(page, /\{ key: "personal", label: "个人资料库", kind: "个人资料" \}/);
  assert.match(page, /data-testid={`policy-filter-\$\{filter\.key\}`}/);
  assert.match(page, /data-testid={`policy-row-\$\{policy\.id\}`}/);
  assert.match(page, /data-testid={`policy-actions-\$\{policy\.id\}`}/);
  assert.match(page, /官网政策: \["hide"\]/);
  assert.match(page, /公司内部资料: \["hide"\]/);
  assert.match(page, /个人资料: \["hide", "delete"\]/);
  assert.match(page, /hide: "手动屏蔽"/);
  assert.match(page, /delete: "删除"/);
  assert.match(page, /刷新页面后恢复/);
});

test("keeps hidden policies in a bottom collapsible restore-only section", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const hiddenSectionStart = page.indexOf('data-testid="hidden-policy-section"');
  const hiddenSectionEnd = page.indexOf("</section>", hiddenSectionStart);
  const hiddenSection = page.slice(hiddenSectionStart, hiddenSectionEnd);

  assert.notEqual(hiddenSectionStart, -1);
  assert.ok(hiddenSectionStart > page.indexOf('data-testid="policy-list"'));
  assert.match(page, /data-testid="hidden-policy-toggle"/);
  assert.match(page, /aria-expanded=\{isHiddenSectionOpen\}/);
  assert.match(page, /data-testid={`hidden-policy-row-\$\{policy\.id\}`}/);
  assert.match(page, /data-testid={`hidden-policy-actions-\$\{policy\.id\}`}/);
  assert.match(page, /hiddenPolicyIds\.includes\(policy\.id\).*?!deletedPolicyIds\.includes/s);
  assert.match(hiddenSection, /EyeOff/);
  assert.match(hiddenSection, /已隐藏/);
  assert.match(hiddenSection, /取消屏蔽/);
  assert.doesNotMatch(hiddenSection, /手动屏蔽|确认删除/);
  assert.match(
    page,
    /setHiddenPolicyIds\(\(current\) => current\.filter\(\(id\) => id !== policy\.id\)\)/,
  );
});

test("requires explicit irreversible confirmation before deleting personal records", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const actionStart = page.indexOf("function handlePolicyAction");
  const actionEnd = page.indexOf("function restoreHiddenPolicy", actionStart);
  const actionBlock = page.slice(actionStart, actionEnd);
  const confirmStart = page.indexOf("function confirmPolicyDeletion");
  const confirmEnd = page.indexOf("function togglePolicyReference", confirmStart);
  const confirmBlock = page.slice(confirmStart, confirmEnd);

  assert.match(actionBlock, /setPendingDeletePolicy\(policy\)/);
  assert.doesNotMatch(actionBlock, /setDeletedPolicyIds/);
  assert.match(confirmBlock, /pendingDeletePolicy\.kind !== "个人资料"/);
  assert.match(confirmBlock, /setDeletedPolicyIds/);
  assert.match(page, /<dialog/);
  assert.match(page, /showModal\(\)/);
  assert.match(page, /aria-labelledby="delete-dialog-title"/);
  assert.match(page, /确认删除个人资料？/);
  assert.match(page, /删除“\{pendingDeletePolicy\.title\}”后无法找回/);
  assert.match(page, />\s*取消\s*<\/button>/);
  assert.match(page, /确认删除/);
  assert.match(page, /onCancel=/);
});

test("keeps the three confirmed documents aligned with hidden-item handling", async () => {
  const [projectPlan, designLanguage, developmentPlan] = await Promise.all([
    readFile(new URL("../PROJECT_PLAN.md", import.meta.url), "utf8"),
    readFile(new URL("../DESIGN_LANGUAGE.md", import.meta.url), "utf8"),
    readFile(new URL("../VIBE_CODING_DEVELOPMENT_PLAN.md", import.meta.url), "utf8"),
  ]);

  for (const document of [projectPlan, designLanguage, developmentPlan]) {
    assert.match(document, /已隐藏/);
    assert.match(document, /取消屏蔽/);
    assert.match(document, /删除后无法找回|无法找回/);
    assert.match(document, /政策预警/);
    assert.match(document, /知识数据库/);
    assert.doesNotMatch(document, /政策知识库/);
    assert.ok(document.indexOf("政策预警") < document.indexOf("知识数据库"));
  }
});

test("implements the warning dashboard, detail drawer, message center, and rules as demos", async () => {
  const warning = await readFile(new URL("../app/policy-warning.tsx", import.meta.url), "utf8");

  for (const metric of ["today", "urgent", "effective", "review", "processed", "source"]) {
    assert.match(warning, new RegExp(`key: "${metric}"`));
  }
  assert.match(warning, /data-testid="warning-trend-chart"/);
  assert.match(warning, /data-testid="warning-field-distribution"/);
  assert.match(warning, /data-testid="warning-list"/);
  assert.match(warning, /data-testid="warning-detail-drawer"/);
  assert.match(warning, /发生了什么/);
  assert.match(warning, /为什么重要/);
  assert.match(warning, /下一步做什么/);
  assert.match(warning, /保存专家判断/);
  assert.match(warning, /查看来源官网/);
  assert.match(warning, /data-testid="message-center-drawer"/);
  assert.match(warning, /\["政策预警", "系统通知", "我的任务"\]/);
  assert.match(warning, /全部标记为已读/);
  assert.match(warning, /通知偏好设置/);
  assert.match(warning, /data-testid="policy-monitoring-rules"/);
  assert.match(warning, /飞书（仅展示）/);
  assert.match(warning, /企业微信（仅展示）/);
  assert.match(warning, /邮件（仅展示）/);
});

test("limits warning demos to the four confirmed business areas", async () => {
  const warning = await readFile(new URL("../app/policy-warning.tsx", import.meta.url), "utf8");
  const categoryType = warning.slice(
    warning.indexOf('type PolicyCategory ='),
    warning.indexOf('type WarningRisk ='),
  );

  assert.match(categoryType, /"集采"/);
  assert.match(categoryType, /"基药目录"/);
  assert.match(categoryType, /"医药合规"/);
  assert.match(categoryType, /"医疗服务价格"/);
  assert.doesNotMatch(warning, /医疗机构管理|商业健康保险/);
});

test("adds four assistant demo sections without claiming real AI", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  assert.match(page, /tabs: \["流程操作", "对话操作", "通用分析", "专项分析"\]/);
  assert.match(page, /data-testid="assistant-flow"/);
  assert.match(page, /data-testid="assistant-chat"/);
  assert.match(page, /data-testid="assistant-general-analysis"/);
  assert.match(page, /data-testid="assistant-special-analysis"/);
  assert.match(page, /政策检索/);
  assert.match(page, /政策解读/);
  assert.match(page, /发起报告/);
  assert.match(page, /role="log"/);
  assert.match(page, /政策与资料/);
  assert.match(page, /业务资料/);
  assert.match(page, /尚未连接真实 AI/);
  assert.match(page, /当前不会跨模块读取真实资料/);
});

test("keeps the demos front-end only and remaining modules as frames", async () => {
  const [page, warning, layout, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/policy-warning.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(page, /^"use client";/);
  assert.match(page, /data-testid={`nav-\$\{item\.key\}`}/);
  assert.match(page, /data-testid="policy-search"/);
  assert.match(page, /"manual-refresh"/);
  assert.match(page, /定期自动监测（演示）/);
  assert.match(page, /本功能区仍停留在第 1 步页面框架/);
  assert.doesNotMatch(page, /\bfetch\s*\(/);
  assert.doesNotMatch(warning, /\bfetch\s*\(/);
  assert.doesNotMatch(
    `${page}\n${warning}`,
    /axios|localStorage|sessionStorage|indexedDB|WebSocket|EventSource|"use server"|\/api\//,
  );

  assert.match(layout, /title:\s*"医药咨询AI中台"/);
  assert.match(layout, /lang="zh-CN"/);

  assert.match(css, /--sidebar-width:\s*285px/);
  assert.match(css, /--topbar-height:\s*80px/);
  assert.match(css, /grid-template-columns:\s*minmax\(0, 2fr\) minmax\(300px, 1fr\)/);
  assert.match(css, /--active-background:\s*#e4e8fd/);
  assert.match(css, /--active-blue:\s*#2d48c6/);
});
