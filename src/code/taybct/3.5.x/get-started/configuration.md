---
# 当前页面的短标题，会在导航栏、侧边栏和路径导航中作为首选
shortTitle: 项目配置
# 当前页面内容描述
description: 项目配置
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
order: 3
dir:
  order: 3
# 页面图标
icon: "mynaui:config"
# 是否原创
isOriginal: false
# 日期
date: 2024-09-27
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
  - 项目配置
# 页面顶上的图片
#cover: /assets/images/ys/KamisatoAyakaBlack.jpg
---

# 项目配置

## Single

单体架构的配置就比较直接，全都放在了`run/src/main/resources/`目录下了

::: details application.yml

```yaml
# 应用版本号
application:
  version: 3.5.7
#服务器配置
server:
  undertow:
    threads:
      # 设置IO线程数, 它主要执行非阻塞的任务,它们会负责多个连接, 默认设置每个CPU核心一个线程
      io: 4
      # 阻塞任务线程池, 当执行类似servlet请求阻塞操作, undertow会从这个线程池中取得线程,它的值设置取决于系统的负载
      worker: 20
    # 以下的配置会影响buffer,这些buffer会用于服务器连接的IO操作,有点类似netty的池化内存管理
    buffer-size: 1024
    # 是否分配的直接内存
    direct-buffers: true
  compression:
    # 是否开启压缩 开了全局就不要开fegin的压缩请求 互斥
    enabled: false
    # 配置支持压缩的 MIME TYPE
    mime-types: text/html,text/xml,text/plain,application/xml,application/json
  servlet:
    context-path: /
# Spring
spring:
  threads:
    virtual:
      # Spring Boot 会自动检测到 JDK 21+ 将应用中所有的异步任务（@Async）和定时任务（@Scheduled）切换到使用虚拟线程执行
      enabled: true
  main:
    #springCloud 的2.1.0以上版本的，将不再默认支持 FeignClient 的name属性 的相同名字。
    #即 ：多个接口上的@FeignClient(“相同服务名”)会报错，overriding is disabled(覆盖 是 禁止的/关闭的)。
    allow-bean-definition-overriding: true
  application:
    # 应用名称
    name: spring-taybct-single
  profiles:
    # 环境配置
    active: dev
    include:
      - datasource
      - es
      - file
      - global-exception
      - taybct
      - mq
      - mybatis
      - prop
      - redis
      - swagger
      - data-scope
      - scheduled-tasks
  servlet:
    multipart:
      max-file-size: 10MB        # 设置单个文件最大大小为10MB
      max-request-size: 100MB    # 设置多个文件大小为100MB
# 日志文件
logging:
  file:
    name: logs/${spring.application.name}/info.log
  level:
    root: error
    io.github.taybct.module.system.task.job: debug
#    io.github.taybct.module.scheduling.mapper: debug
#    io.github.taybct.tool.core: debug
#    io.github.taybct.module.lf.mapper: debug # mybatis sql
#    io.github.taybct.api.system.mapper: debug # mybatis sql
#    io.github.taybct.module.od.mapper: debug # mybatis sql
#    io.github.taybct.auth: DEBUG # oauth2
#    org.springframework.security: DEBUG # oauth2
#    org.springframework.jdbc.core: DEBUG # oauth2
```

:::

通过`application.yml`里面`spring.profiles.include`来加入其他的相关的配置

::: info spring.profiles.include
加载 `application.yml` 同级目录下的 `application-xxx.yml` 里面的配置，`xxx` 就是配置在 `spring.profiles.include` 里面的数组里面的每个值，例如 `redis` 就是 `application-redis.yml`
:::

::: tip 版本说明

3.5.7 起 single 各模块统一使用 `application.yml`，不再使用 `bootstrap.yml`（新版 Spring Cloud Alibaba 不再支持 bootstrap 配置加载）。
:::

## Cloud

微服务的配置，使用的是 [Nacos](../get-started/environments.html#nacos-cloud-必须) 作为配置中心，所以你需要先将环境准备好

### 配置本地的`application.yml`

本地配置的一般是不会做修改的固定配置

::: details 示例 module-system 的 application.yml

```yaml
scheduled-log-centralized:
  enabled: true
  module: ALL
logging:
  level:
    io.github.taybct.tool.core.aop: debug
springdoc:
  info:
    title: "系统模块"
# Spring
spring:
  main:
    #springCloud 的2.1.0以上版本的，将不再默认支持 FeignClient 的name属性 的相同名字。
    #即 ：多个接口上的@FeignClient(“相同服务名”)会报错，overriding is disabled(覆盖 是 禁止的/关闭的)。
    allow-bean-definition-overriding: true
  application:
    # 应用名称
    name: module-system
  profiles:
    active: dev
  config:
    # 导入配置
    # optional: 可选，如果不设置这个在拉取nacos配置异常时会快速失败，会导致 spring 容器启动失败
    # group: 指定 group 覆盖默认 group
    # refreshEnabled: 是否开启动态刷新
    import:
      - optional:nacos:${spring.application.name}.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # 同应用名配置
      - optional:nacos:taybct.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # 基本配置
      - optional:nacos:taybct-global-exception.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # 全局异常配置
      - optional:nacos:taybct-swagger.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # swagger 配置
      - optional:nacos:taybct-redis.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # redis 配置
      - optional:nacos:taybct-mq.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # rabbit mq 配置
      - optional:nacos:taybct-datasource.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # 数据源
      - optional:nacos:taybct-mybatis.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # mybatis-plus 配置
      - optional:nacos:taybct-dubbo.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # dubbo 配置
      - optional:nacos:taybct-data-scope.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # dubbo 配置
  cloud:
    # 使用 nacos 注册发现和配置
    nacos:
      username: nacos
      password: nacos
      discovery:
        # 服务注册地址
        server-addr: 127.0.0.1:8848
        # 命名空间
        namespace: taybct-3-5-x
        # 配置分组
        group: ${spring.profiles.active}
      config:
        # 服务注册地址
        server-addr: 127.0.0.1:8848
        # 命名空间
        namespace: taybct-3-5-x
        # 配置分组
        group: ${spring.profiles.active}
        # 配置文件格式
        file-extension: yml
taybct:
  tenant:
    tenant-tables:
      - sys_role
      - sys_dept
  rsa:
    # resources 目录下的证书
    resource: rsa.jks
    # 生成证书的时候配置的 alias
    alias: rsa
    # 生成证书的时候配置的 密码
    password: taybct
    type:
      LIMITED:
        resource: limited.jks
        alias: limited
        password: limited
        expire-check: true
  scheduled:
    pool-size: 20
    await-termination-seconds: 60
    thread-name-prefix: "Scheduler-"
    wait-for-tasks-to-complete-on-shutdown: true
    packages-to-scan:
      - io.github.taybct.**.task.job
    tasks:
      clearDirtyData:
        task-key: clearDirtyData
        cron: 0 0/1 * * * ?
        description: "清理权限脏数据"
        auto-start: 1
        sort: 0
        params:
          "tenantId": "000000"
      clearExpires:
        task-key: clearExpires
        cron: 0 0/1 * * * ?
        description: "清理登录超时用户"
        auto-start: 1
        sort: 1
        params:
          "tenantId": "000000"
      iniPermissionConfig:
        task-key: iniPermissionConfig
        cron: 0 0/1 * * * ?
        description: "初始化权限配置"
        auto-start: 1
        sort: 2
        params:
          "tenantId": "000000"
      iniParams:
        task-key: iniParams
        cron: 0 0/1 * * * ?
        description: "初始化参数配置"
        auto-start: 1
        sort: 0
        params:
          "tenantId": "000000"
```

:::

::: tip 版本兼容性

3.5.x 起改为通过 `spring.config.import` 导入 Nacos 配置（旧版为 `shared-configs`）：

```yaml
spring:
  config:
    import:
      - optional:nacos:taybct.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # 基本配置
```

详见：[配置更新](../release/3.5.0.html#配置更新)
:::

### 在配置中心(`Nacos`)动态配置

这里默认你已经安装好了[Nacos](../get-started/environments.html#nacos-cloud-必须)

浏览器打开 [http://127.0.0.1:8848/nacos](http://127.0.0.1:8848/nacos)，并登录（账号密码是你自己设置的，默认是 `nacos`/`nacos`）

#### 1. 新增命名空间

| 项目版本 | 命名空间 |
|:--------:|:--------:|
| 2.7.x | taybct-2-7-x |
| 3.2.x | taybct-3-2-x |
| 3.5.x | taybct-3-5-x |

#### 2. 导入配置

1. 找到项目`/_ini`目录下有`Nacos`配置文件
2. 在`Nacos`配置列表选择对应的命名空间
3. 点击`导入配置`按钮，选择上传文件，将`Nacos`配置文件导入
4. 导入成功
5. 之后就可以像配置单体架构一样的配置每个配置文件了

#### 3. 引入配置到项目

在本地的`application.yml`里面配置

``` yaml
spring:
  cloud:
    nacos:
      config:
        shared-configs:
          - data-id: 配置列表的 Data id
            group: 配置列表的 Group
            refresh: true # 是否需要动态刷新
```

::: tip 版本兼容性

3.5.x 起改为通过 `spring.config.import` 导入 Nacos 配置（旧版为 `shared-configs`）：

```yaml
spring:
  config:
    import:
      - optional:nacos:taybct.yml?group=${spring.cloud.nacos.config.group}&refreshEnabled=true # 基本配置
```

详见：[配置更新](../release/3.5.0.html#配置更新)
:::

::: warning Nacos 动态刷新

只需要在需要动态刷新配置的地方添加`@RefreshScope`，就可以实现动态刷新配置了[参考官方文档](https://nacos.io/blog/faq/nacos-user-question-history14883/?source=wuyi#_top)

`Nacos-opensource`中`@RefreshScope`实现配置自动更新的原理可以依据提供的知识进行如下分析：

1. 初始化与注册监听器： 当`Spring Cloud`应用启动时，配置了`@RefreshScope`的`Bean`（如示例中的`ConfigController`）会被`Spring`容器特殊处理。在这个过程中，`Nacos Spring Cloud`客户端会根据`spring.application.name`、`spring.profiles.active`以及配置文件的扩展名（默认是`.properties`或`.yaml`）自动生成`dataId`。之后，它会向`Nacos Server`发起请求，获取与`dataId`匹配的配置内容，并注册一个监听器到`Nacos Server`上，用于监听此`dataId`的配置变化。

2. 配置变更检测： 当`Nacos Server`上的配置发生变化时，它会立即通知所有订阅了该`dataId`的客户端。`Nacos`客户端接收到变更通知后，会触发一个刷新事件。

3. 动态更新配置值： 接收到刷新事件后，`Spring Cloud`框架会重新加载受影响的`Bean`（即那些标记了`@RefreshScope`的`Bean`）。在这个过程中，之前通过`@Value`注入的配置值（如`useLocalCache`）会被重新解析，获取最新的配置内容。因此，当再次调用相关接口（如`/config/get`）时，返回的就是更新后的配置值。

4. 实际操作验证： 示例中通过`Nacos Open API`手动更改`example.properties`的`useLocalCache`值，并通过`HTTP`请求验证配置自动更新的效果。这一步骤直观展示了配置变更后，应用能即时响应并应用新配置的过程。

总结而言，`@RefreshScope`通过在`Spring Cloud`应用启动时注册配置监听器至`Nacos Server`，并在配置变更时重新初始化受影响的`Bean`，从而实现了配置的自动更新。这一机制确保了微服务应用能够在不重启的情况下，实时响应外部配置的变化。

:::