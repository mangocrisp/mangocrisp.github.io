---
shortTitle: Spring TayBct
description: Spring 后端开发框架
index: false
comment: false
article: false
timeline: false
lastUpdated: true
editLink: false
contributors: true
icon: "simple-icons:spring"
dir:
  link: true
isOriginal: false
date: 2024-09-11
category:
  - 代码笔记
tag:
  - 后端
  - Java
  - SpringBoot
  - "Spring Taybct"
  - 开发框架
---

# Spring TayBct

::: tip 5 分钟上手
不想翻长篇文档？直接看 [5 分钟 Quickstart](/code/taybct/3.5.x/get-started/quickstart.html)：创建项目 → `init` → `run` → `verify`。
:::

::: danger 重要！重要！
介于开源需要，本项目已经由组织 [TayBct](https://github.com/taybct) 来维护，原来的部分仓库已经转移到组织 [TayBct](https://github.com/taybct) 的项目下，请移步
:::

Java 后端开发， Spring Boot 框架基础后台管理业务功能集成

## 功能

- <Badge text="后台管理基础功能" type="tip" vertical="middle" /><br>
  后台管理会用到的一些基础功能，包括不限于，用户体系（多租户 + RABC）、字典/参数管理、任务调度、通知公告、流程管理、在线文档

- <Badge text="初始化项目" type="danger" vertical="middle" /><br>
  可以用来当 Spring Boot 项目的初始化模板项目，已经默认集成了一些常用的框架，以及对他们做了常用的配置（这些配置在后续开发的过程中可以自行修改）

- <Badge text="RBAC（角色-权限-控制）" type="info" vertical="middle" /><br>
  最常用的权限控制，权限这里还包含了菜单和接口请求，并且做了动态自动规则

- <Badge text="Spring Cloud GateWay + Nacos + Dubbo（微服务<==>单体架构完美转换）" type="warning" vertical="middle" /><br>
  去掉 Spring Cloud Gateway、Dubbo/Feign、Nacos 就变单体，加上就是微服务，根据项目实际需求来决定

- <Badge text="鉴权/资源服务器" type="danger" vertical="middle" /><br>
  [Spring Authorization Server](https://spring.io/projects/spring-authorization-server)（OAuth2）自定义鉴权类型和后续可扩展

- <Badge text="多数据源" type="info" vertical="middle" /><br>
  兼容多种数据库

- <Badge text="国密" type="tip" vertical="middle" /><br>
  使用国密算法加密涉及到敏感的数据

- <Badge text="RESTful 接口" type="warning" vertical="middle" /><br>
  这边建议所有的后端接口（与前端对接的接口）都严格遵循 [RESTful 风格](https://cn.bing.com/search?q=RESTful)

## 源码

::: info
拿人东西就分享出来，项目代码借鉴了许多互联网上的同行和我自身的经验，希望对你有帮助
:::

<VPBanner
  title="Spring TayBct Tools"
  content="Spring 业务组件基础集成的工具类库，对一些常用的中间件做了基础的常用的集成，并且提供一些业务开发过程中常用的功能模块集成"
  :actions='[
    {
      text: "GitHub",
      link: "https://github.com/taybct/spring-taybct-tools",
    },
    {
      text: "Gitee",
      link: "https://gitee.com/taybct/spring-taybct-tools",
      type: "default",
    },
    {
      text: "GitCode",
      link: "https://gitcode.com/taybct/spring-taybct-tools",
      type: "default",
    },
  ]'
/>

<VPBanner
  title="Spring TayBct"
  content="Spring 业务组件基础集成的基础业务库，对一些常用的系统管理，用户体系等基础功能做了基础的常用的简易的集成，并且提供一些业务开发过程中常用的功能模块集成"
  :actions='[
    {
      text: "GitHub",
      link: "https://github.com/taybct/spring-taybct",
    },
    {
      text: "Gitee",
      link: "https://gitee.com/taybct/spring-taybct",
      type: "default",
    },
    {
      text: "GitCode",
      link: "https://gitcode.com/taybct/spring-taybct",
      type: "default",
    },
  ]'
/>

<VPBanner
  title="Spring TayBct Single"
  content="Spring 业务组件基础集成的基础业务（单体架构），对一些常用的系统管理，用户体系等基础功能做了基础的常用的简易的集成，并且提供一些业务开发过程中常用的功能模块集成"
  :actions='[
    {
      text: "GitHub",
      link: "https://github.com/taybct/spring-taybct-single",
    },
    {
      text: "Gitee",
      link: "https://gitee.com/taybct/spring-taybct-single",
      type: "default",
    },
    {
      text: "GitCode",
      link: "https://gitcode.com/taybct/spring-taybct-single",
      type: "default",
    },
  ]'
/>

<VPBanner
  title="Spring TayBct Cloud"
  content="Spring 业务组件基础集成的基础业务（微服务架构），对一些常用的系统管理，用户体系等基础功能做了基础的常用的简易的集成，并且提供一些业务开发过程中常用的功能模块集成"
  :actions='[
    {
      text: "GitHub",
      link: "https://github.com/taybct/spring-taybct-cloud",
    },
    {
      text: "Gitee",
      link: "https://gitee.com/taybct/spring-taybct-cloud",
      type: "default",
    },
    {
      text: "GitCode",
      link: "https://gitcode.com/taybct/spring-taybct-cloud",
      type: "default",
    },
  ]'
/>

<VPBanner
  title="Spring TayBct Example"
  content="使用 Spring TayBct 创建的 Spring Boot 项目示例，一些无语用文字描述得完整的示例。"
  :actions='[
    {
      text: "GitHub",
      link: "https://github.com/taybct/spring-taybct-example",
    },
    {
      text: "Gitee",
      link: "https://gitee.com/taybct/spring-taybct-example",
      type: "default",
    },
    {
      text: "GitCode",
      link: "https://gitcode.com/taybct/spring-taybct-example",
      type: "default",
    },
  ]'
/>