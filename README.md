# 海桥 · HaiQiao Trade Desk

给独立外贸业务员和小团队的离线工作台。把一条询盘变成报价、待跟进客户和采购需求单。客户资料保存在本机浏览器，团队成员之间不会自动同步。

**[在线试用 · Live demo](https://werrqqf33-byte.github.io/HaiQiao-TradeDesk/)**　**[下载 ZIP · Download](https://github.com/werrqqf33-byte/HaiQiao-TradeDesk/archive/refs/heads/main.zip)**　[报告问题](https://github.com/werrqqf33-byte/HaiQiao-TradeDesk/issues/new?title=%5B%E9%97%AE%E9%A2%98%5D%20%E6%B5%B7%E6%A1%A5%20%C2%B7%20&body=%E5%85%AC%E5%BC%80%E7%95%99%E8%A8%80%EF%BC%8C%E8%AF%B7%E5%8F%AA%E7%94%A8%E8%99%9A%E6%9E%84%E7%A4%BA%E4%BE%8B%EF%BC%8C%E4%B8%8D%E8%A6%81%E9%99%84%E7%A7%81%E4%BA%BA%E4%BF%A1%E6%81%AF%E6%88%96%E6%96%87%E4%BB%B6%E3%80%82%0A%0A%E7%B3%BB%E7%BB%9F%E5%92%8C%E6%B5%8F%E8%A7%88%E5%99%A8%E7%89%88%E6%9C%AC%20/%20Environment%0A%0A%E5%A4%8D%E7%8E%B0%E6%AD%A5%E9%AA%A4%EF%BC%88%E8%99%9A%E6%9E%84%E8%BE%93%E5%85%A5%EF%BC%89%20/%20Steps%0A%0A%E9%A2%84%E6%9C%9F%E7%BB%93%E6%9E%9C%20/%20Expected%0A%0A%E5%AE%9E%E9%99%85%E7%BB%93%E6%9E%9C%20/%20Actual%0A)　[提个建议](https://github.com/werrqqf33-byte/HaiQiao-TradeDesk/issues/new?title=%5B%E5%BB%BA%E8%AE%AE%5D%20%E6%B5%B7%E6%A1%A5%20%C2%B7%20&body=%E5%85%AC%E5%BC%80%E7%95%99%E8%A8%80%EF%BC%8C%E8%AF%B7%E5%8F%AA%E7%94%A8%E8%99%9A%E6%9E%84%E7%A4%BA%E4%BE%8B%EF%BC%8C%E4%B8%8D%E8%A6%81%E9%99%84%E7%A7%81%E4%BA%BA%E4%BF%A1%E6%81%AF%E6%88%96%E6%96%87%E4%BB%B6%E3%80%82%0A%0A%E6%88%91%E6%83%B3%E5%AE%8C%E6%88%90%E7%9A%84%E4%BB%BB%E5%8A%A1%20/%20Task%0A%0A%E7%8E%B0%E5%9C%A8%E5%8D%A1%E5%9C%A8%E5%93%AA%E4%B8%80%E6%AD%A5%20/%20Difficulty%0A%0A%E5%B8%8C%E6%9C%9B%E7%9C%8B%E5%88%B0%E7%9A%84%E7%BB%93%E6%9E%9C%20/%20Desired%20result%0A)　[全部讨论 · Issues](https://github.com/werrqqf33-byte/HaiQiao-TradeDesk/issues)

解压后双击 **`index.html`**，点击「体验示例」。无需注册，先用一笔虚构的帆布袋询盘试用。

**在线演示**　试试将一项到期跟进移到明天，再撤销。在线版不读取或保存客户记录。网页托管在 GitHub Pages，请只用虚构资料。

![海桥欢迎页，可直接进入示例工作区](hq-welcome.png)

**[中文](#中文) · [English](#english) · [Privacy](#privacy)**

An offline workspace for small export teams and independent sourcing agents. Turn a pasted inquiry into a follow-up plan, prepare a supplier brief, and keep track of posts. Open `index.html` directly. No account, API key, package install or build step.

## 中文

海桥是一款面向外贸业务员和采购代理的本地工作台。在仓库页面选择 **Code → Download ZIP**，解压整个文件夹，用新版 Chrome 或 Edge 打开 **index.html**。点击「体验示例」可以试用虚构数据，退出后示例更改会丢弃。

### 试一次改期

在示例中点「今日及逾期跟进」，把一位客户「移到明天」，待跟进人数会从 2 变成 1。点「撤销」恢复。改期只影响本地计划，不会通知客户。撤销只保留最近一次改期，保存其他更改或切换工作区前请先确认。

![示例工作区，逾期、今天和未来的任务分开标记，勿联系客户没有回复按钮](hq.png)

点「跟进日历」下载 ICS 文件，手动导入日历。每个日期只显示待跟进人数，逾期合并到今天。日历是导出时的快照，后续改期不会同步。**旧版升级前请先用原文件导出 JSON 备份**，在新文件夹打开新版后可恢复。

### 试一条询盘

> We need a supplier for 250 canvas bags. Can you offer a sample?

1. 在「询盘分析」粘贴上面这段示例，查看识别依据及建议追问。加上 `Please do not message me.` 再试一次，工具会提示限制联系。
2. 核实采购意向和联系意愿后，选择「新建客户」。可用代号记录产品、市场、阶段和下次跟进日期。只在保存客户时保留已填入备注的询盘。
3. 在「采购需求单」填写试单数量、规格、交期等，分别生成给买家的英文确认稿和给工厂的中文询价稿。输入的产品名称和规格按原文保留。
4. 在「今日跟进」筛选到期客户。已成交、已搁置和勿联系的客户不会进入待跟进列表。标记为勿联系后，回复草稿功能也会关闭。
5. 在「文案与排期」准备帖子，导出日历文件并自行导入日历。时间按当前设备时区解释。海桥不会替你发帖或发消息。

| 导出 | 内容 |
| --- | --- |
| 日报 TXT | 进行中客户数量、到期任务、当天待发内容 |
| 客户 CSV | 当前工作区客户资料，方便在表格中查看 |
| 跟进 ICS | 有日期的进行中客户按天统计，不带客户名、产品和备注 |
| 排期 ICS | 尚未发布的帖子，包含提前 15 分钟提醒 |
| 备份 JSON | 客户和已保存的排期。恢复会替换本版当前工作区，操作前请先备份 |

**隐私提示**　个人记录保存在当前浏览器的本地存储中，没有加密。清理浏览器、切换设备、移动文件或使用隐私窗口都可能使原有数据不可用。浏览器限制存储时，临时更改会在关闭后丢失。经常导出 JSON，并把备份和导出的表格、日报、日历放在私人位置。不要把它们提交到代码仓库。未保存的询盘、需求单和草稿不包含在备份里。

## English

Choose **Code → Download ZIP**, extract the entire folder and open **index.html** in a recent Chrome or Edge browser. Use the language switch in the header. **Try demo** opens an in-memory workspace with fictional contacts. Leaving it discards those edits.

| Tool | What it does |
| --- | --- |
| Inquiry review | Classifies manually pasted text with local keyword rules. Recognizes selected phrases in English, Chinese, Russian and Spanish. Review the context and contact preferences yourself. |
| Contacts | Filter by due date, track sales stages and mark contacts as do-not-contact. Move a due task to tomorrow or undo the last move. The follow-up calendar groups active dated tasks by day, counts overdue tasks today and omits customer details. Import it manually. It does not sync. |
| Replies | Draft six types of reply in English, Spanish, French, Portuguese or Arabic. Names and product details stay as entered. Check drafts before sharing. |
| Sourcing | Prepare buyer and supplier drafts for quotes, sampling, inspection or consolidated shipping. |
| Content | Draft posts, schedule them in local time, export pending entries as ICS and mark published posts manually. |

## Privacy

The public edition uses no cloud service, external scripts or live social feeds. It does not scrape websites, verify buyer identities, send messages or publish posts. An inquiry is only stored if you save it in a contact record. Keyword matches can miss requests or restrictions. Always respect the author's preferences.

Local browser storage and downloads are **unencrypted**. Export the JSON backup before moving the folder or clearing browser data. Restore accepts this edition's version 1 JSON format and replaces the current workspace after confirmation. Drafts outside saved records and demo edits are temporary. Keep backups, exported calendars, customer lists and screenshots with real information out of public repositories and issue reports.

## 反馈与建议

在上方点「报告问题」或「提个建议」，用虚构的询盘、语言、操作步骤和期望结果说明情况。请勿提交客户姓名、原始聊天、备份或日历。GitHub Issues 中的内容对所有人可见。

## Development

The browser app uses plain HTML, CSS and JavaScript. Keep `index.html`, `desk.css`, `desk.js` and `trade.js` together. The business rules in `trade.js` can also run in Node.js. To run the local tests with Node.js 18 or newer, use

```sh
node --test trade.test.cjs
```

For contributions, include a minimal **fictional** example, expected behavior and a test for any changed rule. Report false positives without including the original customer's message or identifying information.

[MIT License](LICENSE)
