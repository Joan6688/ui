# Flood UI

为「黄前水库预演预案平台」重写的 **React 19 + TypeScript** 组件库。视觉沿用原平台的深海军蓝与青色主色，但保留现代布局、细描边、等宽数字与克制的层级，去掉霓虹、扫描线和发光。

构建方式参考 Mantine：以 Rollup 为基础，输出 ESM / CJS 双格式并保留模块边界；JS 不带任何副作用；样式预打包为可单独引用的 CSS 文件，兼顾开箱即用与产物体积。

## 技术栈

| 层 | 选择 |
| --- | --- |
| UI | React 19（peer dependency） |
| 语言 | TypeScript 5.9，`strict` + `verbatimModuleSyntax` |
| 构建 | Rollup 4 + rollup-plugin-esbuild |
| 类型 | `tsc --emitDeclarationOnly` |
| 样式 | 原生 CSS + CSS 变量 + Autoprefixer |
| 演示 | Vite 7 |
| 运行时依赖 | 0（React 由使用方提供） |

## 快速开始

```bash
npm install
npm run dev          # http://127.0.0.1:5173
```

演示站包含概览、基础组件、表单、数据展示、弹窗面板与打包说明六个分区，支持 URL hash 直达，例如 `/#form`。

## 使用

```tsx
import { Button, LineChart } from 'flood-control-ui';
import 'flood-control-ui/styles.css';

export function Overview() {
  return (
    <Button variant="primary" onClick={() => console.log('apply')}>
      应用调度
    </Button>
  );
}
```

`styles.css` 是 base 令牌与 21 份组件样式的合集，适合快速接入。

### 按需样式

每个组件的 CSS 都已经预构建好，可以只引入用到的部分。令牌（`base.css`）只需引入一次：

```ts
import 'flood-control-ui/styles/base.css';
import 'flood-control-ui/styles/button.css';
import 'flood-control-ui/styles/date-picker.css';
```

### 按组件深引用

除了根入口，还可以按组件路径引用，进一步缩小入口图：

```ts
import { Button } from 'flood-control-ui/components/Button';
import 'flood-control-ui/styles/base.css';
import 'flood-control-ui/styles/button.css';
```

组件与样式文件同名（kebab-case），例如 `InputNumber` → `styles/input-number.css`。

### 主题

所有设计令牌都是 `:root` 上的 CSS 变量，可以在自己的样式表里覆盖：

```css
:root {
  --fui-brand: #00d4ff;
  --fui-canvas: #051228;
  --fui-radius-sm: 10px;
  --fui-font-sans: "Inter", "PingFang SC", sans-serif;
}
```

令牌清单见 `src/styles/base.css`。

## 组件

| 分组 | 组件 |
| --- | --- |
| 基础 | `Button` `ActiveButton` `ProgressBar` `TaskStatus` `TagBadge` `InfoItem` `TitleBar` `PanelCard` `Tooltip` |
| 表单 | `Input` `InputNumber` `Select` `DatePicker` `Form` `FormItem` |
| 数据 | `TabGroup` `LineChart` `Table` |
| 弹窗与业务面板 | `Modal` `ThresholdForm` `StorageCurvePanel` `GateSchedulePanel` |

组件以受控为主：

```tsx
const [value, setValue] = useState('default');

<Select value={value} options={options} onChange={setValue} />
```

`Table` 的选择、`Modal` 的开关、`DatePicker` 的值、`ProgressBar` 的进度都遵循同一套 `value` + `onChange` / `open` + `onClose` 约定。`ActiveButton` 与 `Table` 在未传入受控值时也提供内部状态作为兜底。

### Tooltip

悬停/键盘聚焦触发、Esc 关闭的轻量提示气泡。气泡通过 portal 渲染到 `document.body` 并固定定位（置顶，不会被父容器 `overflow` 裁切）；默认在触发元素**下方水平居中**弹出，可指定 `placement="top" | "left" | "right"`。用于把状态提示以 tooltip 形式提供，不在页面正文里堆状态文字；`content` 可放文本或 `TaskStatus`/`TagBadge` 等状态组件。

```tsx
<Tooltip content={<TaskStatus status="success" label="已同步" />} placement="bottom">
  <span>大气和云层</span>
</Tooltip>
```

### TaskStatus

任务状态框不使用状态圆点。`idle` 时完全不渲染；开始时从中心圆形展开为适配文字的胶囊，结束时按原路径反向收起。
状态框（TaskStatus）仅用于 `Tooltip` 内的状态提示；页面级短提示/启动态使用 `TagBadge` 等非状态框组件。

```tsx
<TaskStatus status="loading" label="正在同步调度方案" />
<TaskStatus status="success" label="调度同步完成" />
<TaskStatus status="error" label="同步失败" />
```

- `loading`：橙黄色流动灯带沿边缘旋转。
- `success`：静态绿色环绕灯带。
- `error`：静态红色环绕灯带。
- 底色使用主题的 `--fui-surface-2`；文字与宽度由 `label` 自适应。
- 请保持组件挂载，把 `status` 从 `loading` 切到 `idle` 才会播放反向收起；直接卸载组件不会退场。

## 打包设计

### Rollup + preserveModules

`rollup.config.mjs` 以 `src/index.ts` 和每个组件的 `index.ts` 为入口，使用 `preserveModules` 输出，保留源码的模块边界：

```
dist/
  esm/                  # ESM，.js
  cjs/                  # CommonJS，.cjs
  types/                # tsc 生成的 .d.ts
  styles.css            # 全量样式
  styles/
    base.css            # 令牌 + 无障碍辅助类
    button.css
    date-picker.css
    ...
```

ESM 产物顶部带有 `"use client"` banner，便于在 Next.js App Router / RSC 环境里直接使用交互组件。

### 双格式

`package.json` 同时提供 `main`、`module`、`types` 与完整的 `exports`：

```json
{
  "type": "module",
  "main": "./dist/cjs/index.cjs",
  "module": "./dist/esm/index.js",
  "types": "./dist/types/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/types/index.d.ts",
      "import": "./dist/esm/index.js",
      "require": "./dist/cjs/index.cjs"
    },
    "./components/*": {
      "types": "./dist/types/components/*/index.d.ts",
      "import": "./dist/esm/components/*/index.js",
      "require": "./dist/cjs/components/*/index.cjs"
    },
    "./styles.css": "./dist/styles.css",
    "./styles/*.css": "./dist/styles/*.css"
  }
}
```

### sideEffects 与 Tree-shaking

JS 入口不执行任何顶层副作用：不注入全局样式、不注册全局变量、不读写 `document`。因此未使用的组件可以被 Rollup / Vite / webpack / Rspack 完整摇掉。

`sideEffects` 没有写成字面量 `false`，而是：

```json
"sideEffects": ["**/*.css"]
```

原因很实际：字面量 `false` 会让部分打包器把 `import 'flood-control-ui/styles/button.css'` 也视为可删除的副作用，生产构建里样式会直接消失。这里只对 CSS 保留最小例外，JS 仍然是 100% 可摇树的。

构建产物内置了一项树摇检查：只导入 `Button` 时，压缩后的独立 bundle 约 **1.2 kB**（React 外置），不会包含 `LineChart` 或 `DatePicker`。

### 样式为什么“预打包”

- 运行时没有 CSS-in-JS、没有样式注入、没有首屏额外计算。
- 每个组件的 CSS 在构建期完成 Autoprefixer 处理，保持可读、不压缩，交给使用方的打包器统一压缩。
- 全量入口与逐组件入口来自同一份源文件，不会出现两套样式漂移。
- 组件 JS 不 import CSS，所以按需样式由使用方显式控制，`sideEffects` 的语义也更干净。

### 命令

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动演示站 |
| `npm run typecheck` | 严格类型检查（库 + 演示） |
| `npm run build` | 清空产物并构建 JS、类型、样式 |
| `npm run build:demo` | 构建演示站到 `demo-dist/` |
| `npm run test:pack` | 验证 ESM/CJS、深引用、CSS、Button-only 树摇 |
| `npm run check:emoji` | 扫描源码与文档，禁止 emoji 进入界面 |
| `npm run preview` | 预览演示站生产构建 |

## 目录

```
src/
  components/<Name>/
    <Name>.tsx
    <Name>.css
    index.ts
  hooks/usePopover.ts     # Select / DatePicker 共用的浮层定位
  styles/base.css         # 设计令牌
  types/index.ts
  utils/cx.ts
  index.ts
demo/
  App.tsx                 # 六个分区的演示
  library.css             # 逐组件按需引入 CSS
  demo.css
scripts/
  build-styles.mjs
  test-package.mjs
  clean.mjs
rollup.config.mjs
```

## 设计说明

- **色彩**：`#00D4FF` 青色作为品牌色，画布 `#051228`、面板 `#071A38`，边框使用青色低透明度描边承载层级；成功 `#00DC78`、警告 `#FF9632`、危险 `#FF6464` 各自独立，不使用发光或渐变按钮。
- **字体**：系统 UI 字体栈（Inter / PingFang SC / Microsoft YaHei），数字统一 `font-variant-numeric: tabular-nums`，坐标轴与读数使用等宽字体。
- **形状**：6 / 8 / 12 / 16 四档圆角，控件高度 28 / 34 / 42，卡片 16px 圆角 + 1px 描边，弱阴影。
- **图标**：全部为内联 SVG（箭头、日历、关闭、状态、方向等），不使用 emoji 字体图标；`check:emoji` 会在构建前扫描源码与文档。
- **动效**：常规交互 120–180ms，`cubic-bezier(.2,.7,.3,1)`；状态框展开/收起 480–540ms。移除了扫描线、脉冲和霓虹光晕。
- **布局**：演示站为固定侧栏 + 内容区，卡片栅格在 980px 以下折叠为单列；390px 宽度无横向溢出。

## 可访问性

- 所有交互控件有可见 `:focus-visible` 轮廓。
- `Select` 使用 combobox / listbox 语义与方向键、Home / End、Enter、Esc。
- `DatePicker` 使用 dialog 语义，支持 Esc 与点击外部关闭。
- `Modal` 打开时锁定页面滚动、圈定 Tab 焦点、关闭后恢复触发元素的焦点。
- `ProgressBar` 暴露 slider 语义，支持方向键与 Home / End。

## 已知边界

- React 19 peer dependency；未针对 React 18 做兼容测试。
- 日期组件使用浏览器本地时区，不包含时间选择。
- `Table` 有意不内置排序、分页和虚拟滚动，保持与业务数据源解耦。
- 默认提供深色主题；未内置浅色主题切换，但所有颜色都走 CSS 变量，可在应用层覆盖。
- 组件文案为中文，暂未接入 i18n。

## 验证结果

```
[emoji] clean: 83 files scanned, no emoji found
[pack] ESM + CJS exports ok (22 components)
[pack] per-component CSS ok (4 files checked)
[pack] Button-only bundle: 1.2 kB (minified, React external)
[pack] package version 0.1.0, sideEffects ["**/*.css"]
```
