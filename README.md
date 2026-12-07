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

`styles.css` 是 base 令牌与 26 份组件样式的合集，适合快速接入。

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
| 基础 | `Button` `ActiveButton` `Switch` `ProgressBar` `TaskStatus` `TagBadge` `InfoItem` `TitleBar` `PanelCard` |
| 表单 | `Input` `InputNumber` `Select` `DatePicker` `Form` `FormItem` |
| 数据 | `TabGroup` `LineChart` `Table` |
| 反馈 | `Tooltip` `Alert` `Popconfirm` `ToastProvider` + `useToast` |
| 弹窗与业务面板 | `Modal` `ThresholdForm` `StorageCurvePanel` `GateSchedulePanel` |

组件以受控为主：

```tsx
const [value, setValue] = useState('default');

<Select value={value} options={options} onChange={setValue} />
```

`Table` 的选择、`Modal` 的开关、`DatePicker` 的值、`ProgressBar` 的进度都遵循同一套 `value` + `onChange` / `open` + `onClose` 约定。`ActiveButton` 与 `Table` 在未传入受控值时也提供内部状态作为兜底。

## Button

按钮只表达「做什么」，不表达「选什么」。复选、单选与状态圆点分别属于选择控件和状态指示，不再作为按钮的形状出现。

### 六个维度

| 维度 | Prop | 取值 | 默认值 |
| --- | --- | --- | --- |
| 视觉层级 | `variant` | `primary` / `secondary` / `ghost` / `link` | `primary` |
| 语义色 | `tone` | `default` / `success` / `warning` / `danger` | `default` |
| 尺寸 | `size` | `xs` / `sm` / `md` / `lg` | `md` |
| 轮廓 | `shape` | `default` / `square` / `pill` / `circle` | `default` |
| 状态 | `loading` / `disabled` | `boolean` | `false` |
| 布局与内容 | `block` / `icon` / `children` | 见下表 | — |

层级与语义色是正交的：`variant` 决定填充方式，`tone` 只决定色相，两者可以任意组合。

| variant | 视觉 | 使用场景 |
| --- | --- | --- |
| `primary` | 品牌青实心填充 | 页面或弹窗的主操作 |
| `secondary` | 透明底 + 青色描边 + 青色文字 | 次一级操作，与主操作并排 |
| `ghost` | 无底色无描边，青色文字；悬停出现浅色底 | 工具栏、卡片内操作 |
| `link` | 青色下划线文字 | 跳转、查看详情等最低优先级动作 |

`tone="default"` 使用品牌青；`success` / `warning` / `danger` 只改色相，不改变层级。例如 `variant="secondary" tone="danger"` 是红色描边的次要操作，`variant="ghost" tone="danger"` 是红色文字的危险操作。

### 尺寸与形状

| size | 高度 | 典型场景 |
| --- | --- | --- |
| `xs` | 24px | 表格行内、密集工具栏 |
| `sm` | 28px | 表格操作列、弹窗内 |
| `md` | 34px | 常规表单 |
| `lg` | 42px | 页面底部主提交 |

`shape` 只负责几何轮廓：`default` 为 8px 圆角，`square` 为直角，`pill` 为胶囊，`circle` 为圆形。`circle` 仅用于纯图标按钮，并应提供 `aria-label`。

### 状态

| 状态 | 触发 | 表现 |
| --- | --- | --- |
| Default | — | 当前层级与语义色 |
| Hover | 指针悬停 | 实心提亮；描边与文字出现浅色底；边缘出现语义色流光 |
| Active | 按下 | 切换到 active 色调，整体下压 1px，流光加速 |
| Focus | 键盘 Tab | 2px 语义色轮廓，向外偏移 2px |
| Loading | `loading` | spinner 替代图标，设置 `aria-busy`，阻止重复提交 |
| Disabled | `disabled` | 45% 不透明度，不可聚焦 |

`loading` 不会把按钮变成原生的 `disabled`：按钮仍保持焦点与可读性，点击在事件处理里被拦截；确实需要同时禁用时再传 `disabled`。

### 布局与内容

| 组合 | 写法 |
| --- | --- |
| 纯文字 | `<Button>保存</Button>` |
| 图标 + 文字 | `<Button icon={<PlusIcon />}>新建调度</Button>` |
| 纯图标 | `<Button icon={<PlusIcon />} aria-label="新建调度" />` |
| 整行 | `<Button block>提交</Button>` |

不传 `children` 时自动进入纯图标模式，宽度等于按钮高度。

### 示例

```tsx
<Button variant="secondary" tone="danger" icon={<TrashIcon />}>
  删除方案
</Button>

<Button tone="success" loading loadingText="保存中">
  保存
</Button>

<Button variant="link" onClick={openDetail}>
  查看详情
</Button>

<Button shape="circle" icon={<PlusIcon />} aria-label="新建调度" />
```

### Props

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `'primary' / 'secondary' / 'ghost' / 'link'` | `'primary'` | 视觉层级 |
| `tone` | `'default' / 'success' / 'warning' / 'danger'` | `'default'` | 语义色 |
| `size` | `'xs' / 'sm' / 'md' / 'lg'` | `'md'` | 尺寸 |
| `shape` | `'default' / 'square' / 'pill' / 'circle'` | `'default'` | 轮廓；`circle` 仅纯图标 |
| `block` | `boolean` | `false` | 占满可用宽度 |
| `loading` | `boolean` | `false` | 加载中，阻止重复提交 |
| `loadingText` | `string` | 无 | 加载中替换的文案 |
| `icon` | `ReactNode` | 无 | 前置图标 |
| `children` | `ReactNode` | 无 | 按钮文案；为空时渲染纯图标按钮 |

其余属性透传给原生 `<button>`，`ref` 指向按钮元素。

### 从旧版迁移

| 旧写法 | 新写法 |
| --- | --- |
| `variant="success"` | `variant="primary" tone="success"` |
| `variant="warning"` | `variant="primary" tone="warning"` |
| `variant="danger"` | `variant="primary" tone="danger"` |
| `variant="danger-ghost"` | `variant="ghost" tone="danger"` |
| `shape="checkbox"` | 不再属于 Button，选择控件请使用 `ActiveButton` 或表单组件 |
| `shape="circle"` 状态圆点 | 不再属于 Button，状态指示请使用 `TagBadge dot` |

> 演示站目前通过 `demo/demo.css` 强制所有 Button 使用统一的青描边外观，只保留各自尺寸与文案；组件本身的 `variant` / `tone` API 不变。

## ProgressBar

同一套轨道与填充支持两种形态：

| 形态 | 用法 | 行为 |
| --- | --- | --- |
| 手动 | `value` + `onChange` | 拖动手柄、点击轨道、方向键 / Home / End 调整 |
| 自动 | `value` + `readOnly` | 仅展示进度，不渲染手柄、不可拖动；由业务侧驱动 `value` 推进 |

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | 必填 | 当前值 |
| `max` | `number` | `100` | 最大值 |
| `showValue` | `boolean` | `false` | 右侧显示百分比 |
| `readOnly` | `boolean` | `false` | 只读展示，自动进度使用 |
| `disabled` | `boolean` | `false` | 禁用交互并降低透明度 |
| `onChange` | `(value: number) => void` | 无 | 手动调整回调 |
| `aria-label` | `string` | `'进度'` | 无障碍名称 |

```tsx
<ProgressBar value={progress} showValue onChange={setProgress} />
<ProgressBar value={autoProgress} showValue readOnly aria-label="自动进度" />
```

自动形态只负责展示，推进节奏由业务侧决定；演示站用 4 秒定时器驱动。

## Switch

用于设置项的即时开关，受控与非受控都支持。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `checked` | `boolean` | 无 | 受控状态 |
| `defaultChecked` | `boolean` | `false` | 非受控初始状态 |
| `onCheckedChange` | `(checked: boolean) => void` | 无 | 状态变化回调 |
| `size` | `'sm' / 'md'` | `'md'` | 尺寸 |
| `disabled` | `boolean` | `false` | 禁用交互 |
| `aria-label` | `string` | 无 | 开关名称 |

```tsx
<Switch
  checked={performanceMode}
  onCheckedChange={setPerformanceMode}
  aria-label="性能模式"
/>
```

使用 `role="switch"` + `aria-checked`，支持 Space / Enter 切换；选中态为深青轨道与浅灰滑块，滑块带轻微投影，不额外发光。每次切换时轨道内部有一次 360ms 的轻微明暗律动。

## 反馈组件使用规范

五种反馈 UI 分别是 **Tooltip、Toast、Alert、Popconfirm、Modal**。`TaskStatus` 不是第六种 UI，它是 Toast 的视觉基元，也可作为 Tooltip 的被动内容。

### 选择指南

| 场景 | 使用 | 触发方式 | 是否阻塞页面 | 关闭方式 | 退场 |
| --- | --- | --- | --- | --- | --- |
| 解释一个词、字段或按钮的被动说明 | `Tooltip` | 悬停 / 键盘聚焦 | 否 | 移出 / 失焦 / Esc | 缩回触发点 |
| 一次异步操作的非阻塞结果 | `ToastProvider` + `useToast` | API 调用 | 否 | 自动计时 / `dismiss` | TaskStatus 收回 |
| 需要在页面中持续显示、并推动内容的提醒 | `Alert` | 受控 `open` | 否，但占据布局 | 关闭按钮 / 受控关闭 | 高度收拢 |
| 删除、停用等单步确认 | `Popconfirm` | 点击按钮 | 局部阻塞 | 确认 / 取消 / 外部 / Esc | 缩回触发点 |
| 多字段表单、复杂内容、全屏流程 | `Modal` | 点击按钮 | 是 | 关闭 / 遮罩 / Esc / 页脚 | 中心缩小淡出 |

选择顺序：能内联就不要浮层；能用 Popconfirm 就不要用 Modal；能静默完成就不要用 Alert 打断。

### 统一规则

1. **受控优先**：`Modal`、`Alert` 通过 `open` + `onClose` 受控；`Popconfirm` 支持 `open` + `onOpenChange`，不传时自行管理；`Tooltip` 由悬停/聚焦驱动；Toast 通过 `useToast()` API 发起。
2. **退场是入场的逆过程**：Tooltip / Popconfirm 回到触发点并缩小；Toast 复用 TaskStatus 的收回；Alert 收拢高度并把内容推回；Modal 缩小、淡出并解除背景虚化。动画播放完才卸载，请勿在 `open` 变为 `false` 后立即手动卸载组件。
3. **Portal 与层级**：Tooltip `1300`、Popconfirm `1350`、Toast `1500` 均挂载到 `body`；Modal 遮罩为 `1100`。不要把这些组件放进 `overflow: hidden` 的裁剪容器中用绝对定位模拟。
4. **键盘与焦点**：Tooltip 提供 `aria-describedby` 与 Esc；Popconfirm 打开后聚焦第一个操作按钮；Modal 圈定 Tab 焦点并锁定页面滚动；Alert 使用 `role="alert"`；Toast 使用 TaskStatus 的 `role="status"`。
5. **色调**：Tooltip / Alert / Popconfirm 使用 `tone`；Toast 使用 TaskStatus 的 `loading / success / error`；Modal 沿用主题表面，不额外着色。所有色调都来自 `base.css` 令牌。
6. **内容约束**：Tooltip 只放说明性内容，不承载按钮或关键信息；Popconfirm 只放一个确认问题与两个操作；需要输入或多步操作时改用 Modal。
7. **移动端**：浮层禁止溢出视口；Tooltip / Popconfirm 会自动钳制边界，Modal 最大宽度为 `calc(100vw - 32px)`，Toast 在 600px 以下贴边 16px。

### Tooltip

**用途**：解释图标、字段、缩写或危险操作的含义；不用于操作入口。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `content` | `ReactNode` | 必填 | 提示内容，支持文本或状态组件 |
| `children` | `ReactNode` | 必填 | 触发元素 |
| `placement` | `top / bottom / left / right` | `'top'` | 最终停留位置；`top` 从触发点底部浮起后上移 |
| `tone` | `default / info / success / warning / danger` | `'default'` | 底纹与描边色调 |
| `delay` | `number` | `120` | 悬停后延迟，毫秒 |
| `maxWidth` | `number` | `280` | 内容最大宽度，自动换行 |
| `focusable` | `boolean` | `true` | 是否给包裹层增加 Tab 停靠点 |
| `disabled` | `boolean` | `false` | 禁用提示 |

```tsx
<Tooltip content="按最近 24 小时的入库流量自动推演。" tone="info">
  <span>预演口径</span>
</Tooltip>

<Tooltip content="保存当前调整并写入调度历史。" tone="success" focusable={false}>
  <Button variant="secondary">保存调度</Button>
</Tooltip>
```

**交互**：悬停或聚焦出现；移出或失焦关闭；Esc 关闭。底纹从触发元素底部浮现，向上移动并展开，文字随后淡入。退场按相同路径缩回。

### Toast

**用途**：非阻塞的任务状态反馈，例如“同步成功”“保存失败”；不用于需要用户决策的操作。

`ToastProvider` 需要包在应用根部：

```tsx
// main.tsx
<ToastProvider position="bottom-right">
  <App />
</ToastProvider>
```

```tsx
const toast = useToast();

const id = toast.loading('正在同步调度方案');
toast.update(id, {
  status: 'success',
  label: '调度同步完成',
  duration: 2400,
});
// toast.success('配置已保存')
// toast.error('同步失败')
// toast.dismiss(id)
```

| API | 说明 |
| --- | --- |
| `show({ status, label, duration? })` | 新建一条，返回 id |
| `update(id, options)` | 更新状态/文案；loading 默认不自动消失，success/error 默认 2600ms |
| `dismiss(id?)` | 关闭指定或全部 toast；先播放退场再移除 |
| `loading(label, duration?)` | 默认 `duration=0`，保持直到 update 或 dismiss |
| `success(label, duration?)` | 默认 2600ms |
| `error(label, duration?)` | 默认 2600ms |

`ToastProvider` 的 `position` 支持 `bottom-right`（默认）与 `top-right`。Toast 本身不承载按钮；需要操作时使用 Alert 或 Popconfirm。

#### TaskStatus 视觉基元

Toast 的每条内容都是一枚 TaskStatus：

```tsx
<TaskStatus status="loading" label="正在同步调度方案" />
<TaskStatus status="success" label="调度同步完成" />
<TaskStatus status="error" label="同步失败" />
```

- `idle` 完全不渲染；`loading` 橙黄色流动灯带；`success` 静态绿色灯带；`error` 静态红色灯带。
- 从中心圆形展开为自适应文字宽度的胶囊；退场按原路径收回。
- 直接把 `status` 切到 `idle` 播放退场，不要通过条件渲染立即卸载。

### Alert

**用途**：在当前内容流中持续展示重要提醒、限制或风险；它会真实增加布局高度。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | `false` | 受控显示状态 |
| `tone` | `info / success / warning / danger` | `'info'` | 色调与图标 |
| `title` | `ReactNode` | 无 | 标题 |
| `children` | `ReactNode` | 无 | 说明内容 |
| `closable` | `boolean` | `true` | 是否显示关闭按钮 |
| `onClose` | `() => void` | 无 | 关闭回调，需由父级把 `open` 置为 false |
| `icon` | `ReactNode` | 按 tone 自动 | 自定义图标 |

```tsx
<Alert
  open={alertOpen}
  tone="warning"
  title="调度窗口即将关闭"
  onClose={() => setAlertOpen(false)}
>
  当前方案仍有 2 个闸门未确认。
</Alert>
```

**交互**：从自身顶部向下展开并推开后续内容，内容与图标延迟淡入；关闭时反向收拢并把页面内容推回。退场不会立即卸载，`open` 变为 false 后高度归零。

### Popconfirm

**用途**：对单个按钮操作做轻量、局部的二次确认；不适合多字段表单。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | 必填 | 触发按钮 |
| `title` | `ReactNode` | 必填 | 确认问题 |
| `description` | `ReactNode` | 无 | 补充说明 |
| `tone` | 同 Tooltip | `'warning'` | 确认框色调 |
| `placement` | `top / bottom` | `'top'` | 优先位置，空间不足时自动落到下方 |
| `confirmText` / `cancelText` | `string` | `'确定'` / `'取消'` | 按钮文案 |
| `onConfirm` / `onCancel` | `() => void` | 无 | 操作回调；调用后自动关闭 |
| `open` / `onOpenChange` | `boolean` / `(open: boolean) => void` | 无 | 受控模式 |
| `disabled` | `boolean` | `false` | 禁用触发 |
| `focusable` | `boolean` | `false` | 触发元素本身不是按钮时设为 true |

```tsx
<Popconfirm
  title="删除当前调度方案？"
  description="删除后无法恢复。"
  tone="danger"
  confirmText="删除"
  cancelText="保留"
  onConfirm={remove}
>
  <Button variant="danger">删除方案</Button>
</Popconfirm>
```

**交互**：点击触发按钮打开；焦点落到第一个操作按钮；确认/取消、点击外部、Esc 都会关闭。气泡从按钮底部浮现，上移并展开到内容尺寸，退场缩回触发点。

### Modal

**用途**：承载复杂内容、多字段表单或必须打断当前任务的流程；简单确认优先用 Popconfirm。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | 必填 | 受控开关 |
| `onClose` | `() => void` | 必填 | 关闭回调 |
| `title` | `ReactNode` | 无 | 标题 |
| `children` | `ReactNode` | 无 | 内容 |
| `footer` | `ReactNode` | 默认按钮 | 自定义页脚；`null` 可隐藏 |
| `width` | `number / string` | `440` | 面板宽度 |
| `closable` | `boolean` | `true` | 右上角关闭按钮 |
| `maskClosable` | `boolean` | `true` | 点击遮罩关闭 |
| `showFooter` | `boolean` | `true` | 是否显示默认页脚 |
| `padded` | `boolean` | `true` | 内容内边距 |
| `onConfirm` / `onCancel` | `() => void` | 无 | 页脚回调；不会自动关闭，需父级更新 `open` |

```tsx
<Modal open={open} onClose={() => setOpen(false)} title="新增阈值">
  <ThresholdForm />
</Modal>
```

**交互**：从视口中心淡入并轻微放大，背景同时虚化、变暗；关闭时反向淡出、缩小，动画结束后卸载。打开期间锁定页面滚动，Tab 焦点限制在弹窗内，关闭后恢复触发元素焦点。

### 反模式

- 不要在 Tooltip 中放按钮或必读信息；它只是解释层。
- 不要用 Toast 要求用户确认；Toast 不承载操作。
- 不要在每次成功时都弹 Alert；Alert 是持续占位的提醒，应留给风险与限制。
- 不要用 Popconfirm 收集输入；需要字段时用 Modal。
- 不要用 Modal 做一次“是否删除”的简单确认；优先 Popconfirm。
- 不要在 `open=false` 后立即卸载浮层；退场动画需要组件继续保持挂载。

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

构建产物内置了一项树摇检查：只导入 `Button` 时，压缩后的独立 bundle 约 **1.0 kB**（React 外置），不会包含 `LineChart` 或 `DatePicker`。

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
- **形状**：6 / 8 / 12 / 16 四档圆角，控件高度 24 / 28 / 34 / 42，卡片 16px 圆角 + 1px 描边，弱阴影。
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
[emoji] clean: 98 files scanned, no emoji found
[pack] ESM + CJS exports ok (26 components)
[pack] per-component CSS ok (4 files checked)
[pack] Button-only bundle: 1.0 kB (minified, React external)
[pack] package version 0.3.1, sideEffects ["**/*.css"]
```
