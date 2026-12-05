# sed 与 awk：按行替换和按列统计

> 对应路线：入门层 · 文本三件套与管道（部分覆盖 → 补齐）
> 分工：站内《opition》讲 grep 找内容、《pipe》讲管道、《正则表达》讲正则语法，本篇一律不重复，只补**sed 做替换**与 **awk 按列处理**这两块空缺。

## 1. 三件套的分工

| 工具 | 擅长 | 典型动作 |
|---|---|---|
| grep | 找**哪些行** | 过滤 |
| sed | 对**行内文本**做替换/删除 | 改写 |
| awk | 把行**拆成列**再计算 | 统计 |

三者用 `|` 串起来，就是终端里处理日志的标准流水线。

## 2. sed： substitution 是核心

```bash
sed 's/foo/bar/g'  file.txt        # 每行所有 foo → bar（去掉 g 只换第一个）
sed '2,5s/^/# /'  file.txt         # 只给第 2–5 行加注释前缀
sed -n '10,20p'    file.txt        # 安静模式，只打印 10–20 行
sed '/^$/d'        file.txt        # 删空行
```

格式是 `地址 + 动作`，`s/旧/新/标志` 里的 `/` 只是惯用分隔符，遇到路径可以换成 `s|/old|/new|g`。

`-i` 会直接改原文件，初学建议先不加、确认输出对了再写回：

```bash
sed 's/foo/bar/g' file.txt > file.new && mv file.new file.txt
```

## 3. awk：把每一行当成一排格子

awk 自动按空白把每行切成字段：`$1` 第一列、`$2` 第二列、`$NF` 最后一列、`$0` 整行、`NR` 当前行号。

```bash
awk -F',' '{print $1, $3}' data.csv            # 逗号分隔，取第 1、3 列
awk '$3 > 90 {print $1, $3}' scores.txt       # 条件筛选
awk '{sum += $2} END {print sum}' data.txt    # 第 2 列求和
```

`BEGIN{}` 在处理前跑一次（打印表头、初始化），`END{}` 在所有行读完后跑一次（输出汇总），这是 awk 能当「小型报表工具」的原因。

## 4. 组合起来看日志

```bash
# 找出含 ERROR 的行，取第 4 列（模块名），统计各模块出现次数
grep 'ERROR' app.log | awk '{print $4}' | sort | uniq -c | sort -nr | head

# 一步到位：awk 自带哈希表，连 sort 都省了
awk '/ERROR/ {cnt[$4]++} END {for (m in cnt) print cnt[m], m}' app.log
```

## 小结

grep 负责「留下哪几行」，sed 负责「这几行里改点什么」，awk 负责「改完按列算一算」。正则语法请看《正则表达》，管道语义请看《pipe》，本篇只把缺的两件工具补齐。
