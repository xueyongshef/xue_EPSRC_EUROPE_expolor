# Research Radar · UKRI + 欧盟 + ARIA

[English](README.md) · 简体中文

[打开在线英文版](https://research-radar-ukri-eu-aria.sappyeel66.chatgpt.site/?lang=en) · [打开在线中文版](https://research-radar-ukri-eu-aria.sappyeel66.chatgpt.site/?lang=zh)

当前仅站点所有者的 ChatGPT 账号可访问在线版。

双语研究资助工作台。检索英国 UKRI Gateway to Research、欧盟 CORDIS 和英国 ARIA 的公开项目记录，查看原始来源，并将证据复制到 ChatGPT 分析。

© 2026 Xue Yong @ University of Liverpool · [xue.yong@liverpool.ac.uk](mailto:xue.yong@liverpool.ac.uk)

## 本地运行

从 GitHub 克隆后，使用 Node.js 22.13 或更新版本。在项目目录运行以下命令。

```sh
npm run install:ci
npm run dev -- --host 127.0.0.1 --port 3109
```

在浏览器打开 [http://127.0.0.1:3109](http://127.0.0.1:3109)。实时检索、项目详情和证据包由应用服务端提供，运行时需联网读取各来源的公开记录。

## 使用流程

1. 选择英国 UKRI、欧盟 CORDIS 或英国 ARIA，输入英文关键词或使用主题按钮。
2. UKRI 可联合检索或单独筛选 AHRC、BBSRC、EPSRC、ESRC、MRC、NERC、STFC 和 Innovate UK。Research England 的拨款及项目清单通过官方入口查看。
3. 按当前来源提供的项目类型、状态和计划筛选。UKRI 和欧盟支持开题年份筛选，ARIA 支持按公开资助计划或机会领域筛选。
4. 查看摘要、公开成果及官方来源，将最多 8 个项目加入分析篮。
5. 进入“ChatGPT 分析”，填写可选问题并点击“复制到 ChatGPT 分析”。
6. 点击“打开 ChatGPT”并粘贴提示词与证据。剪贴板不可用时，应用会下载提示词文件。

支持导出当前页 CSV 和完整证据包。UKRI 和欧盟还支持导出年度统计 JSON。UKRI 导出记录注明各项目的资助机构。语言选择和分析篮保存在当前浏览器。项目标题、机构、摘要和成果保留官方原文。

## 按人名和大学搜索

- **UKRI** 通过人名或大学及机构名称查找并选择官方记录。研究者和大学可同时选择，与资助机构、关键词、年份、类型和状态共同筛选。记录按官方编号分别展示，可打开官方记录核对。机构候选优先展示有注册编号或地区资料的记录。
- **CORDIS** 按大学或机构名称查询其协调或参与的公开项目。欧盟筛选以机构为单位。
- **ARIA** 在关键词框中搜索公开目录中的团队成员或机构名称。
- 点击已选名称旁的 × 可取消筛选。点击“扩大到全部年份、类型和状态”可扩大查询范围。

## 数据口径

- UKRI 年度计数使用 GTR API 的开题年份统计。CORDIS 逐年查询完整匹配总数。年度计数与分页无关。
- 计算主题占比时，分母保留资助机构、类型、状态、开题年份及欧盟框架条件，移除关键词、研究者及机构筛选。
- 年份按项目开题年统计，当前年数据尚未完整。资助决策、实际支出和申请成功率需要各自的统计资料。
- UKRI 按人员编号归组，保留牵头和共同参与角色。同名不同编号及没有编号的记录分别显示。CORDIS 按协调机构编号归组。
- UKRI 和 ARIA 金额为英镑，欧盟资助金额为欧元。只汇总当前页已公开的金额。转移项目可能有重复记录。
- ARIA 索引来自官网的资助项目和机会种子项目页面，读取后缓存约 30 分钟。金额按各条项目公开记录收录。官网目录缺少统一的开题日期，年度趋势仅适用于 UKRI 和欧盟。
- CORDIS 的 `SIGNED` 表示已签约。顶部日期是本页最近一次项目记录更新时间，成果日期来自各成果记录的更新时间。
- 项目摘要描述计划开展的研究。论文标题和元数据只适合用于定位公开成果。分析前可通过官方链接核对全文和其他证据。
- 每次选取最多 8 个项目，每项收录前 18 条关联成果。服务端按项目编号重新读取证据。分析篮中的项目可以来自多个来源，年度统计对应当前检索条件。
- 检索以输入的英文关键词为基础，可用英文同义词扩大检索范围。UKRI 和欧盟检索结果缓存约 10 分钟，支持浏览前 10,000 条结果。
- 申请前可结合当前资助策略、开放征集和领域论文验证研究机会。

## 开发维护

```sh
npm run build
node node_modules/typescript/bin/tsc --noEmit
node --test tests/investigators.test.mjs tests/language.test.mjs tests/entities.test.mjs
RADAR_TEST_BASE_URL=http://127.0.0.1:3109 node --test tests/catalogues-live.test.mjs
```

真实接口集成测试需先启动开发服务。`/api/brief` 提供分析提示词和证据，ChatGPT 分析在用户打开的对话中进行。

## 官方来源

- [UKRI Gateway to Research](https://gtr.ukri.org/) · [API 文档](https://gtr.ukri.org/swagger)
- [UKRI 理事会](https://www.ukri.org/councils/) · [Research England 拨款及项目](https://www.ukri.org/what-we-do/what-we-have-funded/research-england/)
- [CORDIS 检索说明](https://cordis.europa.eu/about/search) · [CORDIS 数据服务](https://cordis.europa.eu/about/services)
- [欧盟 Funding & Tenders](https://ec.europa.eu/info/funding-tenders/opportunities/portal/)
- [ARIA 研究领域和项目](https://aria.org.uk/opportunity-spaces) · [ARIA 资助机会](https://aria.org.uk/funding-opportunities)
