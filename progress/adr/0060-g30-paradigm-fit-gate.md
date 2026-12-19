# 0060 · G30 范式选择正确性门禁：facts.paradigm 必须落在该范式的适用作品集内

- **日期**：2026-12-19
- **级别**：L2（新增门禁，需 ADR + selftest golden/mutant）
- **前置**：[书籍OS全面审核-20261219](../reports/书籍OS全面审核-20261219.md) §3 盲区 3；[ADR-0056](0056-rulinsh-anthology-paradigm.md)（水浒/儒林错配的人工修复——本门禁防它复发）

---

## 一、问题：范式「选择」正确性无判据

G13 只判 `paradigm ∈ 五范式`（名字存在），不判「**这本书选这个范式对不对**」。
水浒曾登记 relation-community，而契约把它列在 faction-chronicle——G13/G22 全绿放行，
直到 2026-12-19 人工审核才发现错配。

机器不能读散文（CONTRACT-paradigm.md 的「适用：三国演义、水浒传…」是中文叙述，正则解析脆弱），
所以判据要**数据结构化**：范式 → 适用作品 id 集合，登记在 facts.json，由 ADR 维护。

## 二、决策

1. **facts.json 的 `paradigms` 从「字符串说明」升级为结构化对象**：

```json
"paradigms": {
  "task-chain": {
    "desc": "任务链：关卡序列为核心",
    "appliesTo": ["xiyouji", "fengshen", "jinghuayuan"]
  },
  ...
}
```

   `appliesTo` 是**作品 id 白名单**（含未来书）。说明文字移入 `desc`。
   修改 `appliesTo` = 范式适用变更，**必须走 ADR**（与改契约同级）。

2. **新增 G30**：每个 `scope=enforce|advisory` 且登记了 paradigm 的作品，
   其 id 必须 ∈ `paradigms[paradigm].appliesTo`。不在 ⇒ ERROR。
   外部参照件（三体/中土，dir 非 plugin: 前缀）豁免——它们的范式体系独立，不随本系列契约。

3. **初始 appliesTo 按 ADR-0056 后的现状登记**（契约 §一 适用列表的结构化映射）：

| 范式 | appliesTo |
|---|---|
| task-chain | xiyouji（+未来封神/镜花缘） |
| faction-chronicle | sanguo, shuihu（+未来东周列国志） |
| relation-community | hongloumeng, jinpingmei |
| anthology | liaozhai, rulinsh（+未来三言二拍/阅微草堂笔记） |
| gazetteer | shanhaijing（+未来水经注/徐霞客游记） |

4. **selftest**：golden（全部作品落位正确）+ mutant（水浒改回 relation-community ⇒ 红）。

## 三、连带变更

- `OS/gates/g30-paradigm-fit.mjs`（新门禁）
- `OS/gates/run.mjs` GATES 表注册 G30
- `OS/facts.json` paradigms 结构升级（`desc` + `appliesTo`）
- `OS/CONTRACT-paradigm.md` §四「新增范式」流程补第 5 步：登记 appliesTo 并写 ADR
- `OS/gates/selftest.mjs`：G30 golden/mutant
- 根 AGENTS.md 门禁速查表加 G30（27 条 → 28 条）
- JCP-OS.md 头部与门禁数表述同步

## 四、替代方案与被否决的理由

| 方案 | 否决理由 |
|---|---|
| 正则解析 CONTRACT-paradigm.md 的「适用」行 | 中文散文解析脆弱；契约改措辞就崩；且散文行本就从 facts 派生，倒着解析是循环依赖 |
| 在 CONTRACT-paradigm.md 加机器可读块 | 契约已有机器可读副本 contract-fields.json / facts.json，再开第三个真源违反三域权威 |
| 只靠人工审核 | 人工审核是这次才发现水浒错配的原因，不是解法 |
| G13 里加判定 | G13 职责是「范式存在 + 导出非空」；范式**选择**是独立关注点，混进去会让 mutant 无法独立注入 |

## 五、代价

- 每次给系列加书（开工即登记 facts）都要同步维护 appliesTo——这是一次性的登记成本，换来「错配在门禁层当场红」。
- appliesTo 与契约散文行可能漂移（散文是人读的，appliesTo 是机器判的）。缓解：ADR-0056 式双改纪律 + G30 的 mutant 演示。
- 门禁数 27 → 28，CI/AGENTS.md/JCP-OS 等处的表述要同步。

## 六、验证

```bash
node OS/gates/run.mjs          # 现状全部落位正确（ADR-0056 已修），应 PASS
node OS/gates/selftest.mjs     # G30 golden 绿 / mutant(水浒 relation-community) 红，105→107 项
# 反向验证：手动把 facts 水浒改回 relation-community，G30 应当场红
```

## 七、诚实边界

- G30 判「登记一致性」不是「文学判断」：appliesTo 由 ADR 决定，ADR 论错了 G30 跟着错。
  它防的是**漂移**（facts 与决议不一致），不替代范式论证本身。
- 五范式之外的第八种结构（如史记纪传体）仍走 CONTRACT-paradigm §四「新增范式」流程，G30 的 appliesTo 同步登记。
