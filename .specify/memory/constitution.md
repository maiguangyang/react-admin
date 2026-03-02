# React Admin 项目宪章 (Project Constitution)

> **指令说明**：本文件是 React Admin 项目的最高构建准则。作为 AI 助手，在生成代码、重构或解释逻辑时，**必须**严格遵守本套架构分层原则及代码规范。

## 0. 技术栈介绍 (Tech Stack)

- **核心框架**: React 19 + Vite + TypeScript
- **UI 组件库**: Ant Design 5 (antd)
- **数据层**: GraphQL + Apollo Client (`@apollo/client`)
- **路由**: React Router DOM 7 (`react-router-dom`)
- **状态管理**: Hox (`hox`) + React Hooks 本地状态
- **样式处理**: Less + Ant Design CSS-in-JS

---

## I. 核心架构原则 (Layered Architecture)

### 1. 目录结构职责

```text
src/
├── assets/          # 静态资源 (图片、全局 less、字体等)
├── components/      # 全局复用 UI 组件 (如顶部导航、布局骨架)
├── hooks/           # 自定义 Hooks (useGraphql, useTableList 等)
├── models/          # 业务模型定义、类型抽离或 GraphQL Schema 类型
├── pages/           # 页面级视图组件，按业务模块划分 (如 project/, home/)
├── router/          # 全局路由配置文件
├── services/        # 核心服务 (Apollo Client 实例构建、通用 Table 包装等)
├── types/           # 全局 TypeScript 接口与基础类型定义
└── utils/           # 工具函数层 (localStorage 封装、基础计算逻辑等)
```

### 2. 职责边界与规范

- **UI 层 (`pages`, `components`)**: 负责页面渲染组合与用户交互，**严禁将复杂的数据转换或数据拉取逻辑硬编码在 JSX 渲染流中**。
- **业务逻辑层 (`hooks`)**: 包含核心的组件间共享业务状态、请求分发逻辑、复杂表单验证。必须提取为自定义 Hook 以实现复用与逻辑隔离。
- **服务层 (`services`)**: 专注处理底层的 API 客户端实例化（如 `apollo_service` 中的统一拦截）、统一错误处理、和高度抽象的原子级容器组件（如 `table_service.tsx`）。

---

## II. 状态管理规范 (State Management)

### 1. 局部状态优先原则 (Local vs Global)

- **页面 / 局部状态**: 诸如**列表分页配置**、**请求筛选条件**、**表格选中项 (SelectedRowKeys)** 等页面级瞬态数据，**必须**使用局部的 `useState`、`useReducer`。**严禁**随意使用 `hox` 的 `createStore` 加 `<HoxRoot>` 将其提升为跨页面的全局单例状态，这极易导致路由切换和页面缓存间的数据严重污染与互相串联。
- **全局状态**: 仅限**应用级别真正需要共享的数据**（如：已登录用户信息、系统的全局主题及多语言配置、系统权限菜单树级别的数据），方可使用 `hox` 等全局状态管理方案处理。

---

## III. 数据请求规范 (Data Fetching / GraphQL)

### 1. GraphQL 查询写法规范

- ✅ **推荐模式**: 后续的新增接口或老逻辑重构，采用显式的静态注入以及 `graphql-codegen` 来生成强类型的 Hooks，书写原生的、语义化的 `gql` 语句。
- ❌ **禁止做法**: 严禁通过传入 `mode` 字符串并使用替换字母大小写及 `pluralize` 复数化函数，动态且“聪明”地隐式拼接生成 GraphQL 请求体（例如目前老版 `useGraphql` 中的 `query ${name} ...`）。该模式彻底破坏了 GraphQL 设计初衷之一的强静态类型检查，并且一旦出现拼写规则的不匹配，排查极为困难。

### 2. 视图与接口解耦 (Decoupling)

- 表格视图渲染所需的列配置 (`columns`) 仅应充当对 Ant Design Table 组件的 UI 描述属性。
- 接口请求所需的数据字段，应由专门声明的 GraphQL 片段 (`fields` 参数或直接在 gql 中写明) 决定。**绝对禁止**再次出现利用代码去遍历 `columns` 中的 `dataIndex` 属性来“反向、顺带”推导拼凑 GraphQL 的返回需要字段（如目前的 `ExtractColumnIndex` 方法），该做法严重违反关注点分离，且会丢失嵌套属性及页面隐藏字段。

### 3. 错误捕获

- 涉及到网络层或 GraphQL resolver 抛出的系统性报错，统一集中在 `src/services/apollo_service.ts` 的 `ErrorLink` 中抛出并转换为统一的 Antd `notification / message` 反馈给用户。
- 业务侧页面无需撰写繁琐的 `try-catch` 做重复提示，主要精力放置在根据具体的成功/失败状态执行页面的重构或路由跳转等动作。

---

## IV. UI 组件与样式开发规范 (UI & Styling)

### 1. 组件开发与提取拆分

- 若任意页面组件文件长度不可避免地超过了 200 行，则务必将内部明显结构相对独立、职责聚合的功能块（如：SearchFilter 过滤区、ActionModal 表单弹层组件等）抽离封装为同一 `pages/{模块}` 目录之内的**子组件文件**导入。
- 每个抽离出的组件**必须**清晰地单独声明其 `Props` 的 TypeScript 接口，推荐按照 `FC<I{ComponentName}Props>` 格式定义。

### 2. 样式规范

- 标准和常规的页面结构，主要依赖于 Ant Design 5 提供的内嵌 Design Token 和其默认布局组件完成。
- 如需覆盖修改特定复杂结构的样式，务必使用组件同级的 `.less` 外部样式表文件，同时指定带语义化的专属 `className` 作用域予以引入，**杜绝**在 TSX 结构当中堆砌长篇累牍的 React 内联 `style` 对象属性。

---

## V. 代码红线与合规 (Strict Code Standards)

### 禁止事项 (Don't)

- ❌ **禁止**在不确定变量类型时图省事直接赋以 `any` 类型规避类型检查。若确实碰到不明情况推导困难，也请采用比 `any` 安全的 `unknown`。
- ❌ **禁止**直接将涉及副作用的钩子与异步操作（如 API 请求发起逻辑等）塞入或裸露在组件的主函数也就是 rendering 渲染流当中，导致可能死循环。必须妥当放置于 `useEffect` 或用户主动触发的事件回调函数中执行。
- ❌ **禁止**于各主要页面分散点硬编码：验证的固定字符串凭证 (Auth Token)，本地缓存固定的键名 (LocalStorage keys)，或后端的服务基准地址 (Base URL)。相关内容必须收敛常量配置至 `utils/localStorage.cookie.ts` 以及 `env.ts` 内。

### 必须事项 (Do)

- ✅ **精细命名规范**: 
  - 组件与页面文件命名：统一遵守 PascalCase 大驼峰命名（如 `ProjectDetail.tsx`）抑或是作为被层级包含时的 `index.tsx`。
  - 工具函数、Hooks逻辑库：统一使用 camelCase 小驼峰命名（如 `useGraphql.tsx`, `utils.ts`）。
  - 下层独立服务文件：统一使用 snake_case（按原项目既定风格继承，如 `apollo_service.ts`、 `table_service.tsx`）。
- ✅ **路由静态集权定义**: 新增菜单与独立访问链接模块时，必须统一收归在 `src/router/index.tsx` 及内部对应逻辑节点下进行配置，结合 React 提供的 `lazy` 懒加载能力配套由 `Suspense` 包装完成配置加载。
- ✅ **干净依赖引入 / 绝对路径导入**: 代码顶部的模块 `import` 时，无论嵌套结构深浅程度，在非导入相对同级同下属的子文件场景下，均**必须强制实施使用 Vite alias 预设前缀 `~@/`** 从工程根起点起算进行的**相对绝对化路径**引用。

---

## VI. 工程轮子调用指北

作为智能助手参与项目编写或给开发提供方案建议时，在实现目标之前应先**主动识别利用并复用本系统内现有的既有稳定设计理念及实用轮子**：
- 想呼叫页面统一气泡弹窗等轻量操作层交互组件时使用 Hook 工具：`useAntdAction()`
- 想进行一个标准的管理后台的查询表格搭建时：优先查阅并调用容器包裹 `table_service.tsx` 中的能力。
- 设计页面跳转导航以及根据相关当前所在树层级路径反馈给到业务侧时：参考 `utils/utils.ts` 结合 React Router 自带方法一同配合。

---

## VII. 代码修改后的检验与测试 (Post-Modification Validation)

每一次代码修改、新增功能或是大范围重构结束后，**必须**履行以下检验步骤，才能视作交付工作完成：

### 1. 静态代码分析与类型检查 (Linting & Type Checking)
- **执行构建及类型约束验证**: 修改完成后必须在终端运行 `npm run build` 或 `tsc -b` 以确认不会引发任何 TypeScript 编译与类型报错。
- **强制代码规整校验**: 必须执行 `npm run lint` 确保所有的新代码以及修改点全部顺应配置的 ESLint 规范，消灭 Warning 和 Error。

### 2. 界面与交互验证 (UI & Logic Verification)
- 确保有改动的组件在各类状态下（Loading、Error、Empty、Data Loaded）均能符合预期运行，不造成白屏干预。
- 若使用了 GraphQL 或状态管理修改，必须运行 `npm run dev` 在本地开发服务器实际载入查看有无 GraphQL Schema Validation 报错，以及状态是否响应变更。

---
**版本**: 2.1.0 (Added Post-Modification Validation) | **Ratified**: 2026-03-02
