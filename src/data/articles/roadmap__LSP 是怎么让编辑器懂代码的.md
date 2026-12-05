# LSP 是怎么让编辑器懂代码的

> 对应路线：高阶层 · LSP 与编辑器原理（部分覆盖 → 补齐）
> 分工：站内《Vim光标移动与跳转速查》讲 `gd` 等**按键怎么用**，本篇不重复快捷键，只讲按下之后**谁在后台干活**：语言服务器、JSON-RPC 与符号索引。

## 1. 一个问题：每个编辑器都要重写一遍 C 解析器吗

跳转定义、补全、实时报错，本质上都需要「理解这门语言」。如果 VS Code、Vim、Emacs 各自实现一套 C/C++ 解析器，既重复又容易行为不一致。

LSP（Language Server Protocol）把这件事拆成两边：

```
编辑器（client）  ← JSON-RPC over stdin/stdout →  语言服务器（server）
  负责显示、光标、快捷键                          负责解析语法树、建符号索引
```

编辑器只管「用户把光标放在第 9 行第 6 列，问这里定义在哪」，服务器只管「查索引，回一个文件位置和行列号」。协议是标准，于是**同一个 clangd 可以同时服务 VS Code、Neovim、Emacs**。

## 2. 一次跳转背后发了什么

一个简化过的请求（换行只是便于阅读）：

```json
{"jsonrpc":"2.0","id":1,"method":"textDocument/definition",
 "params":{"textDocument":{"uri":"file:///home/me/main.c"},
           "position":{"line":9,"character":6}}}
```

服务器回：

```json
{"jsonrpc":"2.0","id":1,
 "result":{"uri":"file:///home/me/add.h","range":{"start":{"line":3,"character":4},
                                                  "end":{"line":3,"character":7}}}}
```

编辑器拿到 `uri + range`，把光标挪过去 —— 一次 `gd` 就完成了。日常还有三类主要消息：

| 能力 | 方法 | 触发时机 |
|---|---|---|
| 跳转定义 | `textDocument/definition` | `gd` / F12 |
| 补全 | `textDocument/completion` | 敲字符时 |
| 诊断（红波浪线） | `publishDiagnostics` | 文件保存 / 内容变更 |

客户端还会用 `textDocument/didChange` 把每次改动同步给服务器，服务器增量更新自己的语法树。

## 3. 为什么补全有时准、有时不准

- **索引还没建完**：大项目第一次打开，服务器要解析全部头文件与依赖，索引完成前列出的符号不全 —— 这就是「为什么要等一会儿」；
- **语法树不完整**：代码写到一半括号没闭合，解析器只能做容错恢复，猜测自然不准；
- **编译参数没给对**：C/C++ 靠 `compile_commands.json`（或 `c_cpp_properties.json`）才知道头文件路径和宏定义，缺了它就找不到自定义头文件；
- **动态特性**：宏、模板、反射、运行时生成的成员，静态分析本来就无法完全确定。

## 4. 动手观察

```bash
# 多数编辑器能打开 LSP 日志，例如 Neovim
:LspLog
```

日志里就是一长串 `didOpen` / `didChange` / `completion` 的 JSON-RPC 报文，对照着看，比读文档更直观。

## 小结

LSP 的价值不在某个功能，而在**把「编辑器」和「语言理解」解耦**：编辑器负责交互，语言服务器维护语法树与符号索引，两者用 JSON-RPC 说话。理解了这层，回到《Vim光标移动与跳转速查》里的快捷键，就知道每次按键背后都有一次协议往返。
