---
# 当前页面的短标题，会在导航栏、侧边栏和路径导航中作为首选
shortTitle: 5 分钟 Quickstart
# 当前页面内容描述
description: 5 分钟从零跑起一个 Spring TayBct 项目
# 是否在侧边栏或目录中索引当前页面
index: true
# 当前页面是否开启评论功能
comment: true
# 是否将该文章添加至文章列表中
article: true
# 是否将该文章添加至时间线中
timeline: true
# 是否显示页面最后更新时间
lastUpdated: true
# 是否显示编辑链接
editLink: true
# 是否显示贡献者
contributors: true
# 指定当前页面在侧边栏或目录中的排序
order: 0
dir:
  order: 0
# 页面图标
icon: "hugeicons:rocket-01"
# 是否原创
isOriginal: true
# 日期
date: 2026-12-25
# 类别
category:
  - 代码笔记
tag:
  - 后端
  - Java
  - SpringBoot
  - "Spring Taybct"
  - 开发框架
  - 快速开始
  - Quickstart
---

# 5 分钟 Quickstart

从零到访问接口大约 **5 分钟**（不含首次拉取 Docker 镜像与 Maven 依赖的下载时间）。
需要 **3.5.7 及以上版本**（自带 `taybct.py` 本地开发 CLI），最新版本号见 [`versions.json`](/code/taybct/versions.json)。

<VPBanner
  title="只想看一条命令？"
  content="创建项目后执行 python taybct.py init 再 python taybct.py run，就起来了。"
/>

## 0. 前置条件

| 依赖 | 版本 | 说明 |
| --- | --- | --- |
| Docker | Desktop（Windows / macOS）或 Docker Engine + Compose v2 | 启动本地中间件；**请确认 Docker 已启动** |
| JDK | 21 | 项目基于 Spring Boot 3.5.x，需要 JDK 21 |
| Python | 3.9+ | 运行项目根目录的 `taybct.py`（只用标准库） |
| Maven | 3.9+ | 构建项目；也可使用项目自带的 `gradlew` |

> 前端可选：Node 20+（pnpm），用于启动 `vue-pure-admin` / `gx-web` 等前端项目，后端可独立跑通。

## 1. 创建项目

::: tabs

@tab 单体架构（single，推荐新手）

```bash
mvn -B -ntp archetype:generate \
  -DarchetypeGroupId=io.github.taybct \
  -DarchetypeArtifactId=spring-taybct-single-archetype \
  -DarchetypeVersion=3.5.7 \
  -DgroupId=com.example \
  -DartifactId=demo-single \
  -Dversion=1.0.0 \
  -Dpackage=com.example.demo \
  -DinteractiveMode=false

cd demo-single
```

@tab 微服务（cloud）

```bash
mvn -B -ntp archetype:generate \
  -DarchetypeGroupId=io.github.taybct \
  -DarchetypeArtifactId=spring-taybct-cloud-archetype \
  -DarchetypeVersion=3.5.7 \
  -DgroupId=com.example \
  -DartifactId=demo-cloud \
  -Dversion=1.0.0 \
  -Dpackage=com.example.demo \
  -DinteractiveMode=false

cd demo-cloud
```

@tab 从源码克隆（保留更新源）

```bash
# 单体
git clone https://gitee.com/taybct/spring-taybct-single.git demo-single
cd demo-single

# 微服务
git clone https://gitee.com/taybct/spring-taybct-cloud.git demo-cloud
cd demo-cloud
```

源码方式保留 `.git` 与更新源，后续框架升级可以直接 `git fetch origin && git pull`；archetype 生成的项目更干净，但没有自动更新源，后续可用 `git` 手工对比升级。
:::

::: tip 两种架构怎么选
拿不准就先选 **single（单体）**：没有 Nacos，启动快、好改；后续业务复杂了再拆成 cloud。
:::

## 2. 初始化环境（init）

```bash
python taybct.py init
```

一条命令完成：

1. 检查 JDK / Python / Docker / Maven 等本地环境；
2. **首次自动轮换证书密钥**：脚手架随附的默认 RSA / SM2 / SM3 / SM4 / JWT 密钥是公开的，`init` 会生成项目专属密钥，并用新密钥重新加密配置里的 `ENC(...)` 密文；同时把 `sys_user` 全部用户的密码重置为默认密码 `123456`（可用 `--default-password` 指定；已轮换过的项目不会重复重置）；
3. 按 `docker-compose.yml` 启动本地中间件；**宿主机端口被占用时自动改用空闲端口**（映射记录在 `.taybct/ports.json`，后续 `init` / `run` 自动沿用）；
4. 启动并等待中间件就绪：single 需要 PostgreSQL、Redis；cloud 需要 Nacos（`8848` OpenAPI、`8080` 控制台）、PostgreSQL、Redis；cloud 还会把 `_ini/nacos/nacos-config.zip` 导入 Nacos 命名空间 `taybct-3-5-x`、分组 `dev`；
5. 初始化数据库：导入 `_ini/pgsql/taybct.sql`（以及 cloud 的 SQLite 默认库）。

按需追加选装中间件（逗号分隔）：

```bash
python taybct.py init --with mq               # RabbitMQ，自动安装 x-delayed-message 延迟消息插件
python taybct.py init --with es               # Elasticsearch 8（单节点，本地模式）
python taybct.py init --with logstash         # ELK：Elasticsearch + Logstash（同步 api_log 表）
python taybct.py init --with rustfs           # RustFS 对象存储（S3 兼容）
python taybct.py init --with elk,rustfs       # 组合示例
```

## 3. 启动项目（run）

```bash
python taybct.py run
```

- **single**：构建 `run` 模块并后台启动，默认端口 `9102`；
- **cloud**：构建并后台启动默认 4 个模块：`gateway(9102)`、`auth(9000)`、`module-system(8101)`、`admin-websocket(8003)`；可用 `--modules gateway,auth` 只启动子集。

启动日志在 `logs/run/<模块>.log`。

## 4. 打开页面，登录体验

::: tabs

@tab single

- 接口文档（Knife4j / Swagger）：<http://127.0.0.1:9102/doc.html>
- 登录入口：`http://127.0.0.1:9102/login`（验证码 `/captcha`）
- 默认账号：`admin`，密码 **`123456`**（首次 `init` 已重置全部 `sys_user` 密码）

@tab cloud

- 前端示例（网关自带静态资源）：<http://127.0.0.1:9102/pureadmin/index.html>
- 网关聚合接口文档：<http://127.0.0.1:9102/doc.html>
- 默认账号：`admin`，密码 **`123456`**

:::

::: warning 首次登录后请修改密码
`123456` 只用于本地首次登录；`init --keep-keys` 仅用于本机临时调试，**不要在生产环境使用默认密钥与默认密码**。
:::

## 5. 提交前自检（verify）

```bash
python taybct.py verify
```

期望输出 `verify: 6/6 通过`，分别检查：

1. `spec/` 机器可读规约（`framework-spec.json` / `compatibility-matrix.yaml` / `changelog.json`）；
2. `AGENTS.md` / `llms.txt`（面向 AI 的工程规约）；
3. `check-class-override.py`（禁止同包同名类覆盖框架实现）；
4. `check-version-sync.py`（Maven 与 Gradle 版本属性一致）；
5. `docker-compose.yml` 与兼容矩阵的中间件 / 端口一致；
6. 证书密钥已不是脚手架默认值。

## 6. 日常维护：排障 / 升级 / 交付

跑通之后，`taybct.py` 还提供三个后续环节的命令，均支持 `--json` 输出机器可读结果（schema 分别为 `taybct-doctor/1`、`taybct-upgrade/1`、`taybct-handover/1`），退出码 `0` 表示通过。

### doctor：只读体检与排障

```bash
python taybct.py doctor            # 逐项输出 [PASS/WARN/FAIL/SKIP] 与修复建议
python taybct.py doctor --deep     # 额外探测运行中的 Nacos / PostgreSQL / Redis 连通性
python taybct.py doctor --strict   # 把 WARN 也视为失败（退出码 1）
```

检查项覆盖：`spec/` 规约文件、Maven 与 Gradle 版本一致、同包同名类覆盖、`docker-compose.yml` 与兼容矩阵一致、证书密钥是否已轮换、`.taybct` 状态文件与残留的 `run` 进程、Docker / JDK 基线 / 构建工具、中间件容器状态、宿主机端口占用（中间件端口由 `init` 自动重映射，应用入口端口需自行释放）。

**只读，不会改动任何文件**；启动失败、执行 `init` 之前或提交前想确认环境时都可以先跑一次。与 `verify` 的区别：`verify` 是提交前门禁，`doctor` 回答“现在哪里有问题、应该怎么修”。

### upgrade：升级框架版本

```bash
python taybct.py upgrade --to 3.5.8 --dry-run   # 只预览文件改动与迁移项，不写盘
python taybct.py upgrade --to 3.5.8             # 应用修改
```

- 仅支持**当前版本线内**升级（如 `3.5.x`），跨线（如 `3.5.7 → 3.6.0`）会拒绝并提示按迁移文档手工升级；当前已是目标版本会提示无需升级；降级需加 `--force`。
- 同步更新 `pom.xml` 的 `spring-taybct-tools.version`、`gradle.properties` 的 `taybct-project.spring-taybct-tools.version`，以及 `spec/framework-spec.json`、`spec/compatibility-matrix.yaml`、`spec/changelog.json` 的版本元数据。
- 输出 `(from, to]` 区间每个版本的 `changes`、`migrations`、`manualConfirm`、`handover` 注意项；区间内存在 `breaking` 变更时，真正应用必须加 `--force`。
- 应用前自动把被修改的文件备份到 `.taybct/backup/`（`--no-backup` 可关闭），应用后自动运行 `check-version-sync.py`。
- 若本地 `spec/changelog.json` 缺少目标版本条目，会给出警告；请先从目标版本仓库同步该文件，才能拿到完整的迁移说明。

### handover：生成交付说明

```bash
python taybct.py handover                  # 在项目根目录生成 HANDOVER.md
python taybct.py handover --zip            # 同时打包报告与 handover.json 到 .taybct/handover/
```

报告按项目当前实际状态生成，包含项目与 Git 概览、框架版本与基线、中间件端口、模块与入口端口、常用命令、证书密钥轮换状态（**不含任何密钥、口令或指纹明文**）、门禁校验结果、当前版本交付注意项、已知限制与文档链接。目标报告或压缩包已存在时需加 `--force` 覆盖，或用 `--output` / `--zip-output` 指定其他路径。

## 7. 停止与清理

```bash
python taybct.py run --stop       # 停止后端进程
docker compose down               # 停止中间件容器（数据卷保留；加 -v 连数据一起删除）
```

## 8. 接入前端（可选）

后端是纯接口服务，前端可以任选其一：

- [vue-pure-admin（spring-taybct 分支）](https://gitee.com/mangocrisp/vue-pure-admin/tree/spring-taybct/)：在分支目录执行 `pnpm install && pnpm dev`，开发代理默认指向后端 `127.0.0.1:9102`；
- [gx-web](https://turtlewxg.github.io/gx-web-doc/)：Vue3 + Element Plus 的开源框架，与后端做了较完整的集成。

## 常用命令速查

| 命令 | 作用 |
| --- | --- |
| `python taybct.py init` | 初始化本地开发环境（中间件 + 配置 / 数据库 + 密钥轮换） |
| `python taybct.py init --with mq,es,logstash,rustfs` | 追加选装中间件 |
| `python taybct.py run` | 构建并后台启动（cloud 默认 4 个核心模块；`--modules` 可选子集） |
| `python taybct.py run --stop` | 停止由 `run` 启动的进程 |
| `python taybct.py verify` | 提交前门禁校验（6 项） |
| `python taybct.py doctor` | 只读体检并给出修复建议（`--deep` 探测连通性、`--strict` 把 WARN 视为失败） |
| `python taybct.py upgrade --to 3.5.8 --dry-run` | 升级框架版本预演（去掉 `--dry-run` 应用，修改前备份到 `.taybct/backup/`） |
| `python taybct.py handover` | 生成不含密钥明文的交付说明 `HANDOVER.md`（`--zip` 同时打包） |
| `python taybct.py keys status` | 查看证书/密钥是否仍为脚手架默认值 |
| `python taybct.py keys rotate` | 重新生成项目专属密钥并重置 `sys_user` 密码 |
| `python taybct.py images save` / `images load` | 导出 / 导入离线中间件镜像 tar（`.taybct/images/`） |

## 卡住了？

| 现象 | 处理 |
| --- | --- |
| 提示 Docker 不可用 | 启动 Docker Desktop（Windows 需开启 WSL2）；命令行确认 `docker info` 正常 |
| 端口被别的程序占用 | 不用处理，`init` 会自动换空闲端口并写入 `.taybct/ports.json`，后续命令自动沿用 |
| 镜像拉取很慢或超时 | `python taybct.py init --registry docker.m.daocloud.io`；或 `images save` / `images load` 走离线包，再 `init --no-pull` |
| 首次 `init` 很慢 | 第一次要构建测试代码生成密钥（约 1 分钟）并拉取中间件镜像，之后会复用缓存 |
| 想跳过初始化 | 已有环境时可用 `--skip-nacos`（cloud）、`--skip-db`；`--keep-keys` 仅本机临时调试（`verify` 会警告） |
| 不确定哪里出了问题 | 先跑 `python taybct.py doctor`（只读），按输出的 `FAIL` / `WARN` 与建议逐项处理 |

更多细节：

- [创建项目](./createproject.md)（archetype 版、Gradle 切换、手动启动）
- [项目结构](./structure.md)｜[项目配置](./configuration.md)｜[项目部署](./deploy.md)
- [指南](../guide/)｜[JavaDoc 接口文档](https://mangocrisp.github.io/javadoc/spring-taybct-tools-doc/index.html)
