# RXUI

React 19 + TypeScript 组件库，包含磨砂玻璃 `Card`、交互式亚克力 `HaloButton` / `HaloToggleButton`，以及整合后的 Flood Control UI 全部组件。

![Acrylic UI preview](./docs/acrylic-ui.png)

## 启动

```bash
pnpm install
pnpm dev
```

默认地址：`http://127.0.0.1:5173`

## 预览

- 左侧保留 `20vw` 纯黑侧栏；
- 页面背景使用 `bcgp.png`，固定居中并铺满视口；
- 点击侧栏中的组件名，在右侧显示对应的组件预览；
- `基础组件`、`表单组件`、`数据展示`、`反馈组件`、`弹窗与面板` 为可折叠的组件类型，展开后每个组件都有独立预览；
- `progress-bar` 为只读进度条，`drag-bar` 为可拖动进度条。

## Acrylic UI Kit

来自 [Joan6688/ui](https://github.com/Joan6688/ui) 的 26 个组件已经按类型拆分到侧栏，并各自拥有独立预览：

- 按钮：`button` 预览使用 `HaloButton`，右侧提供长、宽、背景颜色控制；内部组件继续复用 Flood UI `Button`；
- 基础与容器：`active-button` 预览使用 `HaloToggleButton`，其余为 `Switch`、`ProgressBar`、`TaskStatus`、`TagBadge`、`InfoItem`、`TitleBar`、`PanelCard`；
- 表单：`Input`、`InputNumber`、`Select`、`DatePicker`、`Form`、`FormItem`；
- 数据：`TabGroup`、`LineChart`、`Table`；
- 反馈：`Alert`、`Tooltip`、`Popconfirm`、`Toast`；
- 面板：`Modal`、`ThresholdForm`、`StorageCurvePanel`、`GateSchedulePanel`。

所有面板使用现有 `Card` 组件作为亚克力容器；组件样式统一覆盖为白色玻璃、背景模糊与深色文字。

`ProgressBar` 在侧栏拆分为两个入口：`progress-bar` 是只读进度条，`drag-bar` 是可拖动进度条。

`Card` 不再提供单独预览，仅作为面板和容器的亚克力底层。

`button` 预览中的单个 `HaloButton` 默认是半透明圆角亚克力背板，背景颜色可选主色、成功、强调和灰黑色（`#555555`）；悬停时背板变亮并取消透明；按下时暗色更深并从鼠标位置向外扩散，扩散圆边缘带 `10px` 虚化，时长为 `0.8s`、先快后慢，暗色覆盖范围内的文字变为暗色背景的反色；松开时暗色层整体淡出、按钮整体变亮，文字过渡回黑色，时长为 `0.4s`；若按下后不足 `0.6s` 就松开，扩散圆会继续完成扩散，同时松开过渡照常进行；每次按下都会从 `0` 重新开始自己的扩散，前一次未完成不影响下一次扩散，多次按下产生的扩散动画会同时存在；不使用内阴影。文字超过按钮宽度 2/3 时自动省略。

`active-button` 预览中的单个 `HaloToggleButton` 提供与 `button` 相同的长、宽、背景颜色控制；初始为浅色，按下后暗色从点击位置向外扩散并保持深色，再次按下则浅色从点击位置向外扩散并保持浅色；`10px` 边缘虚化、`0.8s` 先快后慢、每次按下重新开始扩散、多次按下的扩散动画同时共存、文字反色及无内阴影效果与 `button` 一致。文字超过按钮宽度 2/3 时自动省略。

## Theme

- 组件主体跟随背景，使用中性白色玻璃；侧栏保持纯黑，背景图保持 `bcgp.png`；
- 所有组件文字保持黑色，使用微软雅黑 / Arial；
- 导航 `24px`，栏目名称 `20px / 18px`，正文标题 `32px`，正文内容使用微软雅黑 `18px`、行高 `32px`，正文 `500`、标题与按钮等 `600`；
- 强调色只用于少数位置：主按钮、开关与进度、选中状态、图表和状态指示；
- `#468faf` 作为主强调色，`#06d6a0` 与 `#ef476f` 只用于成功、警告、危险等特殊情况；
- 全局取消所有边框，继续保留亚克力材质、透明和模糊效果。

## Card

卡片直接使用 `backdrop-filter` 模糊背景，避免额外模糊层影响子元素；`20%` 白色底色完成玻璃质感，无边框、无阴影。

```tsx
import { Card } from 'rxui';
import 'rxui/rxui.css';

export function Example() {
  return <Card aria-label="Frosted glass card" />;
}
```

## Halo Buttons

`HaloButton` 与 `HaloToggleButton` 与 `Card` 一起从包根导出：

```tsx
import { HaloButton, HaloToggleButton } from 'rxui';
import 'rxui/rxui.css';

export function HaloExample() {
  return (
    <>
      <HaloButton
        width={360}
        height={64}
        color="#468faf"
        aria-label="打开调度预案"
      >
        点击查看完整调度预案并下发详情
      </HaloButton>
      <HaloToggleButton
        width={360}
        height={64}
        color="#468faf"
        defaultActive={false}
        aria-label="打开调度预案"
      >
        点击查看完整调度预案并下发详情
      </HaloToggleButton>
    </>
  );
}
```

组件支持 `width`、`height`、`color`；`HaloToggleButton` 另外支持 `defaultActive` 与 `onActiveChange`。

## 构建

```bash
pnpm build       # 构建预览页到 dist-demo
pnpm build:lib   # 构建组件库到 dist
pnpm typecheck   # TypeScript 检查
```
