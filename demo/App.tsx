import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ActiveButton,
  Alert,
  Button,
  DatePicker,
  Form,
  FormItem,
  GateSchedulePanel,
  InfoItem,
  Input,
  InputNumber,
  LineChart,
  Modal,
  PanelCard,
  Popconfirm,
  ProgressBar,
  Select,
  StorageCurvePanel,
  Table,
  TabGroup,
  TagBadge,
  TaskStatus,
  ThresholdForm,
  TitleBar,
  Tooltip,
  useToast,
} from 'flood-control-ui';
import type {
  ChartSeries,
  ScheduleListItem,
  SelectOption,
  TableColumn,
  TaskStatusState,
  ThresholdValue,
} from 'flood-control-ui';
import { CodeBlock } from './CodeBlock';
import { ArrowDownIcon, ArrowRightIcon, BrandIcon, CheckIcon, NavIcon, PlusIcon } from './icons';
import type { NavIconName } from './icons';

type SectionId = 'overview' | 'basic' | 'form' | 'data' | 'feedback' | 'overlays' | 'packaging';

interface NavItem {
  id: SectionId;
  label: string;
  icon: NavIconName;
  count?: string;
}

const NAV_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: '开始',
    items: [{ id: 'overview', label: '概览', icon: 'overview' }],
  },
  {
    label: '组件',
    items: [
      { id: 'basic', label: '基础组件', icon: 'basic', count: '06' },
      { id: 'form', label: '表单组件', icon: 'form', count: '05' },
      { id: 'data', label: '数据展示', icon: 'data', count: '03' },
      { id: 'feedback', label: '反馈组件', icon: 'feedback', count: '05' },
      { id: 'overlays', label: '弹窗与面板', icon: 'overlays', count: '03' },
    ],
  },
  {
    label: '工程',
    items: [{ id: 'packaging', label: '打包与样式', icon: 'packaging' }],
  },
];

const SECTION_LABELS: Record<SectionId, string> = {
  overview: '概览',
  basic: '基础组件',
  form: '表单组件',
  data: '数据展示',
  feedback: '反馈组件',
  overlays: '弹窗与面板',
  packaging: '打包与样式',
};

const SECTION_META: Record<
  Exclude<SectionId, 'overview'>,
  { eyebrow: string; title: string; desc: string }
> = {
  basic: {
    eyebrow: 'Components · 01',
    title: '基础组件',
    desc: '按钮、状态与信息颗粒，构成界面的基础语汇。所有组件共享同一套间距、圆角与中性色令牌。',
  },
  form: {
    eyebrow: 'Components · 02',
    title: '表单组件',
    desc: '受控组件优先，输入、选择与日期保持一致的交互反馈；布局与校验提示尽量轻量。',
  },
  data: {
    eyebrow: 'Components · 03',
    title: '数据展示',
    desc: '为高密度的调度数据准备：双轴曲线、可选择表格与分段标签，数字统一使用等宽字形。',
  },
  feedback: {
    eyebrow: 'Components · 04',
    title: '反馈组件',
    desc: '用同一套动画语汇呈现提示、轻提示与警告：从触发点出现，向上或向下展开，并在需要时推动页面内容。',
  },
  overlays: {
    eyebrow: 'Components · 05',
    title: '弹窗与面板',
    desc: '通过 Portal 渲染的遮罩层，配合焦点管理、ESC 关闭与组合式业务面板。',
  },
  packaging: {
    eyebrow: 'Engineering',
    title: '打包与样式',
    desc: 'Rollup 输出 ESM / CJS 双格式与完整类型；样式预构建为可单独引用的文件，JS 保持无副作用。',
  },
};

const SELECT_OPTIONS: SelectOption[] = [
  { label: '默认配置', value: 'default' },
  { label: '高级配置', value: 'custom' },
  { label: '应急调度', value: 'emergency' },
];

const TABS = [
  { value: 'plan-a', label: '方案 A' },
  { value: 'plan-b', label: '方案 B' },
  { value: 'plan-c', label: '方案 C' },
];

const TAB_DETAILS: Record<string, { desc: string; mode: string; level: string }> = {
  'plan-a': { desc: '常规预演，按日均入流 1,200 m³/s 推演。', mode: '均衡调度', level: '208.50' },
  'plan-b': { desc: '强降雨情景，叠加 6 小时 80mm 面雨量。', mode: '预泄调度', level: '207.20' },
  'plan-c': { desc: '保坝工况，优先控制最高库水位。', mode: '保坝调度', level: '209.80' },
};

const CHART_LABELS = ['20:00', '22:00', '00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00'];

const CHART_SERIES: ChartSeries[] = [
  {
    name: '入库流量',
    color: 'var(--fui-chart-1)',
    area: true,
    data: [1600, 2400, 5200, 8600, 9800, 7200, 4600, 2800, 1800],
  },
  {
    name: '出库流量',
    color: 'var(--fui-chart-2)',
    data: [1200, 1800, 3800, 6400, 7600, 6100, 4200, 2600, 1500],
  },
  {
    name: '库水位',
    color: 'var(--fui-chart-3)',
    axis: 'right',
    data: [206.8, 207.4, 208.9, 211.2, 212.4, 211.8, 210.5, 209.1, 208.2],
  },
];

interface MonitorRow {
  [key: string]: unknown;
  id: number;
  name: string;
  type: string;
  value: number;
  unit: string;
  updated: string;
  status: boolean;
}

const TABLE_ROWS: MonitorRow[] = [
  { id: 1, name: '水位上限', type: '预警', value: 210.5, unit: 'm', updated: '12-02 09:40', status: true },
  { id: 2, name: '入库流量', type: '紧急', value: 8000, unit: 'm³/s', updated: '12-02 09:32', status: true },
  { id: 3, name: '库容上限', type: '一般', value: 12000, unit: '万m³', updated: '12-02 08:55', status: true },
  { id: 4, name: '闸门开度', type: '监测', value: 6.5, unit: 'm', updated: '12-02 08:20', status: true },
  { id: 5, name: '面雨量', type: '预警', value: 80, unit: 'mm', updated: '12-01 22:10', status: false },
];

const TABLE_COLUMNS: TableColumn<MonitorRow>[] = [
  { key: 'name', label: '监测项', width: '140px' },
  { key: 'type', label: '类型', width: '80px' },
  { key: 'value', label: '阈值', width: '90px', align: 'right' },
  { key: 'unit', label: '单位', width: '80px' },
  { key: 'updated', label: '更新时间', width: '120px' },
  { key: 'status', label: '状态', width: '64px', align: 'center', type: 'tag' },
];

const GATE_INITIAL: ScheduleListItem[] = [
  { id: 1, name: '默认方案', modifyTime: '2026-11-26 14:29:59' },
  { id: 2, name: '保大坝', modifyTime: '2026-11-25 09:10:30' },
  { id: 3, name: '保下游', modifyTime: '2026-11-24 16:45:22' },
];

const SWATCHES = [
  { name: 'Brand', hex: '#00D4FF' },
  { name: 'Text', hex: '#EAF6FF' },
  { name: 'Canvas', hex: '#051228' },
  { name: 'Surface', hex: '#071A38' },
  { name: 'Success', hex: '#00DC78' },
  { name: 'Warning', hex: '#FF9632' },
];

const TREE_SHAKING_CODE = `import { Button } from 'flood-control-ui';

// Rollup / Vite 只会保留 Button 及其依赖，
// LineChart、DatePicker 不会进入最终产物。`;

const FULL_STYLE_CODE = `// 一次引入全部令牌与组件样式
import 'flood-control-ui/styles.css';`;

const ON_DEMAND_STYLE_CODE = `// 令牌只引一次
import 'flood-control-ui/styles/base.css';

// 按组件引用，只带上用到的样式
import 'flood-control-ui/styles/button.css';
import 'flood-control-ui/styles/date-picker.css';`;

const PACKAGE_JSON_CODE = `{
  "type": "module",
  "main": "./dist/cjs/index.cjs",
  "module": "./dist/esm/index.js",
  "types": "./dist/types/index.d.ts",
  "sideEffects": ["**/*.css"],
  "exports": {
    ".": {
      "types": "./dist/types/index.d.ts",
      "import": "./dist/esm/index.js",
      "require": "./dist/cjs/index.cjs"
    },
    "./styles.css": "./dist/styles.css",
    "./styles/*.css": "./dist/styles/*.css"
  },
  "peerDependencies": {
    "react": ">=19.0.0",
    "react-dom": ">=19.0.0"
  }
}`;

const BUILD_OUTPUT = [
  ['dist/esm/', 'ESM，preserveModules 保留模块边界'],
  ['dist/cjs/', 'CommonJS，.cjs 后缀'],
  ['dist/types/', '完整 .d.ts 类型声明'],
  ['dist/styles/', 'base.css + 25 份组件样式'],
];

function readSection(): SectionId {
  const ids = new Set<string>(NAV_GROUPS.flatMap((group) => group.items.map((item) => item.id)));
  const hash = window.location.hash.replace('#', '');
  return ids.has(hash) ? (hash as SectionId) : 'overview';
}

function PageHead({
  eyebrow,
  title,
  desc,
  meta,
}: {
  eyebrow: string;
  title: string;
  desc: string;
  meta?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="page-title">{title}</h1>
        <p className="page-desc">{desc}</p>
      </div>
      {meta && <div className="page-head-meta">{meta}</div>}
    </div>
  );
}

function SectionHead({
  kicker,
  title,
  desc,
  count,
}: {
  kicker: string;
  title: string;
  desc: string;
  count?: string;
}) {
  return (
    <div className="section-head">
      <div>
        <span className="section-kicker">{kicker}</span>
        <h2 className="section-title">{title}</h2>
        <p className="section-desc">{desc}</p>
      </div>
      {count && <span className="section-count">{count}</span>}
    </div>
  );
}

export function App() {
  const [section, setSection] = useState<SectionId>(readSection);
  const toast = useToast();

  useEffect(() => {
    const onHashChange = () => {
      setSection(readSection());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const [notice, setNotice] = useState('');
  const noticeTimer = useRef<number | undefined>(undefined);
  const notify = (message: string) => {
    setNotice(message);
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 2600);
  };
  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);

  const toastTimers = useRef<number[]>([]);
  useEffect(
    () => () => {
      toastTimers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const runToast = (outcome: 'success' | 'error') => {
    const id = toast.loading('正在同步调度方案');
    const timer = window.setTimeout(() => {
      toast.update(id, {
        status: outcome,
        label: outcome === 'success' ? '调度同步完成' : '同步失败',
        duration: 2400,
      });
    }, 1000);
    toastTimers.current.push(timer);
  };

  const [alertOpen, setAlertOpen] = useState(false);

  const [pressedDot, setPressedDot] = useState(true);
  const [pressedCheck, setPressedCheck] = useState(true);
  const [progress, setProgress] = useState(42);
  const [taskStatus, setTaskStatus] = useState<TaskStatusState>('loading');
  const [taskLabel, setTaskLabel] = useState('正在同步调度方案');
  const [chips, setChips] = useState({ teal: true, blue: false, amber: false, green: true });
  const [baseInput, setBaseInput] = useState('');
  const [unitInput, setUnitInput] = useState('1200');
  const [password, setPassword] = useState('reservoir2026');
  const [numberValue, setNumberValue] = useState(999);
  const [selectValue, setSelectValue] = useState<string | number>('default');
  const [dateValue, setDateValue] = useState<Date | number | null>(new Date(2026, 11, 2));
  const [monthValue, setMonthValue] = useState<Date | number | null>(new Date(2026, 11, 1));
  const [yearValue, setYearValue] = useState<Date | number | null>(2026);
  const [tab, setTab] = useState('plan-a');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Array<string | number>>([1, 3]);
  const [form, setForm] = useState({ username: '', password: '', type: 'default', remark: '' });
  const [formError, setFormError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [curveOpen, setCurveOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [threshold, setThreshold] = useState<ThresholdValue>({
    type: 'water',
    value: '210.5',
    remark: '汛限水位',
  });
  const [curveYear, setCurveYear] = useState(2026);
  const [gateList, setGateList] = useState<ScheduleListItem[]>(GATE_INITIAL);
  const [gateCurrent, setGateCurrent] = useState<string | number>(1);

  const filteredRows = TABLE_ROWS.filter((row) => {
    const keyword = search.trim();
    if (!keyword) return true;
    return row.name.includes(keyword) || row.type.includes(keyword);
  });

  const tabDetail = TAB_DETAILS[tab] ?? TAB_DETAILS['plan-a'];
  const selectedOption = SELECT_OPTIONS.find((option) => option.value === selectValue);

  const updateGateName = (id: string | number, name: string) => {
    setGateList((list) => list.map((item) => (item.id === id ? { ...item, name } : item)));
  };

  const createGate = () => {
    const id = Date.now();
    setGateList((list) => [
      ...list,
      { id, name: `新调度 ${list.length + 1}`, modifyTime: '--' },
    ]);
    setGateCurrent(id);
    notify('已创建新的调度方案');
  };

  const duplicateGate = (item: ScheduleListItem | null) => {
    if (!item) return;
    const id = Date.now();
    setGateList((list) => [...list, { ...item, id, name: `${item.name} 副本` }]);
    setGateCurrent(id);
    notify(`已复制「${item.name}」`);
  };

  const removeGate = (item: ScheduleListItem) => {
    setGateList((list) => {
      const next = list.filter((entry) => entry.id !== item.id);
      if (gateCurrent === item.id) setGateCurrent(next[0]?.id ?? '');
      return next;
    });
    notify(`已删除「${item.name}」`);
  };

  const saveGate = (item: ScheduleListItem | null) => {
    if (!item) return;
    setGateList((list) =>
      list.map((entry) =>
        entry.id === item.id
          ? { ...entry, modifyTime: new Date().toLocaleString('zh-CN', { hour12: false }) }
          : entry,
      ),
    );
    notify(`「${item.name}」已保存`);
  };

  const submitForm = () => {
    if (!form.username.trim()) {
      setFormError('请输入用户名');
      return;
    }
    setFormError('');
    notify(`表单已提交：${form.username} · ${form.type}`);
  };

  const confirmThreshold = () => {
    if (!threshold.type || !(Number(threshold.value) > 0)) {
      notify('请填写有效的阈值类型与数值');
      return;
    }
    setModalOpen(false);
    notify(`阈值已保存：${threshold.value} m`);
  };

  const renderOverview = () => (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-eyebrow">
            <i />
            React 19 · TypeScript component system
          </span>
          <h1 className="hero-title">
            为水库调度而生的
            <br />
            <span>现代 React 组件库</span>
          </h1>
          <p className="hero-copy">
            Flood UI 以 React 19 与 TypeScript 重写，采用 Mantine 式的打包思路：Rollup 构建、ESM / CJS
            双入口、JS 无副作用，以及预打包、按需引入的样式。视觉延续原平台的深海军蓝与青色，但去掉霓虹、扫描线和发光，把科技感收进更克制的层级里。
          </p>
          <div className="hero-actions">
            <Button
              variant="primary"
              onClick={() => {
                window.location.hash = 'basic';
              }}
            >
              浏览组件
            </Button>
            <Button
              variant="secondary"
              icon={<ArrowRightIcon />}
              onClick={() => {
                window.location.hash = 'packaging';
              }}
            >
              查看打包策略
            </Button>
          </div>
          <div className="hero-chips">
            <span className="hero-chip">react 19.2</span>
            <span className="hero-chip">typescript 5.9</span>
            <span className="hero-chip">rollup 4</span>
            <span className="hero-chip">esm + cjs</span>
            <span className="hero-chip">css prebuilt</span>
          </div>
        </div>
        <div className="hero-panel">
          <div className="pipeline">
            <div className="pipeline-head">
              <span>PACKAGE PIPELINE</span>
              <span className="pipeline-live">
                <i />
                ready
              </span>
            </div>
            <div className="pipeline-step">
              <span>src/index.ts</span>
              <code>TypeScript</code>
            </div>
            <div className="pipeline-arrow">
              <ArrowDownIcon />
            </div>
            <div className="pipeline-step is-accent">
              <span>Rollup + esbuild</span>
              <code>preserveModules</code>
            </div>
            <div className="pipeline-arrow">
              <ArrowDownIcon />
            </div>
            <div className="pipeline-outputs">
              <span>dist/esm</span>
              <span>dist/cjs</span>
              <span>dist/types</span>
              <span>dist/styles</span>
            </div>
            <div className="pipeline-foot">sideEffects: CSS only · React 19 peer dependency</div>
          </div>
        </div>
      </section>

      <div className="stats">
        <div className="stat">
          <span className="stat-value">25</span>
          <span className="stat-label">生产组件</span>
        </div>
        <div className="stat">
          <span className="stat-value">2</span>
          <span className="stat-label">ESM + CJS</span>
        </div>
        <div className="stat">
          <span className="stat-value">0</span>
          <span className="stat-label">运行时依赖</span>
        </div>
        <div className="stat">
          <span className="stat-value">1</span>
          <span className="stat-label">全量样式入口</span>
        </div>
      </div>

      <SectionHead
        kicker="Showcase"
        title="监测概览"
        desc="把曲线、标签与键值信息组合成一块真实的调度面板。"
        count="Composed"
      />
      <div className="demo-grid">
        <PanelCard
          className="span-2 chart-panel"
          title="实时调度曲线"
          subtitle="LineChart / TagBadge / InfoItem"
          extra={
            <TagBadge type="success" dot>
              实时
            </TagBadge>
          }
        >
          <LineChart
            series={CHART_SERIES}
            xLabels={CHART_LABELS}
            yLeftLabel="m³/s"
            yRightLabel="m"
            yLeftMin={0}
            yLeftMax={12000}
            yRightMin={204}
            yRightMax={214}
            height={252}
          />
          <div className="overview-meta">
            <InfoItem label="当前库水位" value="208.42" unit="m" />
            <InfoItem label="入库流量" value="9,800" unit="m³/s" />
            <InfoItem label="闸门开启" value="3 / 5" unit="孔" />
          </div>
        </PanelCard>

        <PanelCard title="设计基线" subtitle="沿用原平台的深蓝与青色" extra={<TagBadge type="info">Dark</TagBadge>}>
          <div className="swatch-grid">
            {SWATCHES.map((swatch) => (
              <div key={swatch.name} className="swatch">
                <span className="swatch-color" style={{ background: swatch.hex }} />
                <span>
                  <span className="swatch-name">{swatch.name}</span>
                  <span className="swatch-hex">{swatch.hex}</span>
                </span>
              </div>
            ))}
          </div>
          <div className="type-specimen">
            <span className="type-aa">Aa</span>
            <span className="type-sample">
              <strong>调度概览</strong>
              <span>Inter / PingFang SC · 13 / 1.6</span>
            </span>
            <span className="type-mono">208.42</span>
          </div>
        </PanelCard>

        <PanelCard
          title="发布形态"
          subtitle="为 Tree-shaking 与按需样式而设计"
          extra={
            <Button
              variant="ghost"
              size="sm"
              icon={<ArrowRightIcon />}
              onClick={() => {
                window.location.hash = 'packaging';
              }}
            >
              打包策略
            </Button>
          }
        >
          <ul className="check-list">
            <li>
              <CheckIcon />
              ESM / CJS 双入口，preserveModules 保留模块边界
            </li>
            <li>
              <CheckIcon />
              JS 全部无副作用，CSS 是唯一显式声明的副作用面
            </li>
            <li>
              <CheckIcon />
              styles.css 与 25 份逐组件 CSS 预构建
            </li>
            <li>
              <CheckIcon />
              React 19 peer dependency，完整 TypeScript 声明
            </li>
          </ul>
        </PanelCard>
      </div>
    </>
  );

  const renderBasic = () => (
    <>
      <PageHead {...SECTION_META.basic} meta={<TagBadge type="default">6 组示例</TagBadge>} />
      <div className="demo-grid">
        <PanelCard
          className="span-2"
          title="Button 按钮"
          subtitle="变体、尺寸、形状与状态"
          extra={<TagBadge>7 variants</TagBadge>}
        >
          <div className="demo-block">
            <div className="specimen-grid">
              <div className="demo-group">
                <span className="demo-label">Variant</span>
                <div className="demo-row">
                  <Button>主要操作</Button>
                  <Button variant="secondary">次要操作</Button>
                  <Button variant="success">成功</Button>
                  <Button variant="warning">警告</Button>
                  <Button variant="danger">危险</Button>
                  <Button variant="ghost">幽灵</Button>
                </div>
              </div>
              <div className="demo-group">
                <span className="demo-label">Size</span>
                <div className="demo-row">
                  <Button size="sm">小尺寸</Button>
                  <Button size="md">默认尺寸</Button>
                  <Button size="lg">大尺寸</Button>
                </div>
              </div>
              <div className="demo-group">
                <span className="demo-label">Shape</span>
                <div className="demo-row">
                  <Button
                    shape="circle"
                    variant="success"
                    aria-label="切换在线状态"
                    pressed={pressedDot}
                    onPressedChange={setPressedDot}
                  />
                  <Button
                    shape="circle"
                    variant="warning"
                    aria-label="切换告警状态"
                    pressed={!pressedDot}
                    onPressedChange={(next) => setPressedDot(!next)}
                  />
                  <Button
                    shape="checkbox"
                    pressed={pressedCheck}
                    onPressedChange={setPressedCheck}
                  >
                    显示图例
                  </Button>
                  <Button
                    shape="checkbox"
                    variant="success"
                    pressed={!pressedCheck}
                    onPressedChange={(next) => setPressedCheck(!next)}
                  >
                    自动刷新
                  </Button>
                </div>
              </div>
              <div className="demo-group">
                <span className="demo-label">State</span>
                <div className="demo-row">
                  <Button disabled>不可用</Button>
                  <Button variant="secondary" disabled>
                    禁用次要操作
                  </Button>
                </div>
              </div>
            </div>
            <div className="demo-group">
              <span className="demo-label">Block</span>
              <Button variant="secondary" block icon={<PlusIcon />}>
                整行按钮
              </Button>
            </div>
            <p className="demo-note">
              主要按钮使用原平台的青色；危险操作保持独立的红色语义。形状为 circle 时仅渲染状态圆点。
            </p>
          </div>
        </PanelCard>

        <PanelCard title="ActiveButton 状态标签" subtitle="轻量的可切换 chip" extra={<TagBadge type="info">chip</TagBadge>}>
          <div className="demo-block">
            <div className="demo-row">
              {(['teal', 'blue', 'amber', 'green'] as const).map((color) => (
                <ActiveButton
                  key={color}
                  color={color}
                  active={chips[color]}
                  onActiveChange={(active) => setChips((current) => ({ ...current, [color]: active }))}
                >
                  {color === 'teal' ? '方案 A' : color === 'blue' ? '方案 B' : color === 'amber' ? '预泄' : '保坝'}
                </ActiveButton>
              ))}
            </div>
            <p className="demo-note">既支持父级受控，也可以在未传入 active 时自行维护状态。</p>
          </div>
        </PanelCard>

        <PanelCard title="ProgressBar 进度" subtitle="可拖拽的进度控制" extra={<TagBadge type="success">validated</TagBadge>}>
          <div className="demo-block">
            <ProgressBar value={progress} showValue onChange={setProgress} aria-label="方案完成度" />
            <p className="demo-note">当前进度 {progress}% · 支持点击、拖动与方向键调整。</p>
            <ProgressBar value={62} showValue disabled aria-label="只读进度" />
          </div>
        </PanelCard>

        <PanelCard
          className="span-2"
          title="TaskStatus 任务状态"
          subtitle="圆形展开、半圆分离、边缘灯带"
          extra={<TagBadge type="info">animated</TagBadge>}
        >
          <div className="status-demo">
            <div className="status-demo__stage">
              <TaskStatus status={taskStatus} label={taskLabel} />
            </div>
            <div className="status-demo__controls">
              <div className="demo-row">
                <Button
                  size="sm"
                  onClick={() => {
                    setTaskStatus('loading');
                    setTaskLabel('正在同步调度方案');
                  }}
                >
                  开始任务
                </Button>
                <Button
                  size="sm"
                  variant="success"
                  disabled={taskStatus === 'idle'}
                  onClick={() => {
                    setTaskStatus('success');
                    setTaskLabel('调度同步完成');
                  }}
                >
                  标记完成
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={taskStatus === 'idle'}
                  onClick={() => {
                    setTaskStatus('error');
                    setTaskLabel('同步失败');
                  }}
                >
                  标记失败
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={taskStatus === 'idle'}
                  onClick={() => setTaskStatus('idle')}
                >
                  清除状态
                </Button>
              </div>
              <p className="demo-note">
                开始前不占位，结束时按展开过程反向收起。加载中为橙黄色流动灯带；完成与失败切换为静态绿色 / 红色环绕灯带。
              </p>
            </div>
          </div>
        </PanelCard>

        <PanelCard title="TagBadge 标签" subtitle="五种语义色调">
          <div className="demo-block">
            <div className="tag-cloud">
              <TagBadge dot>默认</TagBadge>
              <TagBadge type="info" dot>
                信息
              </TagBadge>
              <TagBadge type="success" dot>
                正常
              </TagBadge>
              <TagBadge type="warn" dot>
                预警
              </TagBadge>
              <TagBadge type="danger" dot>
                紧急
              </TagBadge>
            </div>
            <p className="demo-note">标签高度统一为 22px，默认带 1px 同色系描边，可选用状态圆点。</p>
          </div>
        </PanelCard>

        <PanelCard title="InfoItem 信息项" subtitle="键值对的高密度排布">
          <div className="info-list">
            <InfoItem label="设计库水位" value="208.50" unit="m" />
            <InfoItem label="当前库水位" value="208.42" unit="m" />
            <InfoItem label="入库流量" value="9,800" unit="m³/s" />
            <InfoItem label="数据更新时间" value="09:40:12" />
          </div>
        </PanelCard>

        <PanelCard className="span-2" title="TitleBar 标题栏" subtitle="返回、图标与右侧操作区">
          <div className="titlebar-preview">
            <TitleBar
              title="黄前水库 · 预演预案"
              subtitle="2026 调度方案"
              icon={<BrandIcon />}
              onBack={() => notify('已返回上一级')}
              actions={
                <>
                  <TagBadge type="success" dot>
                    已同步
                  </TagBadge>
                  <Button variant="ghost" size="sm">
                    导出
                  </Button>
                </>
              }
            />
            <div className="titlebar-body">
              <TagBadge>方案 A</TagBadge>
              <TagBadge type="info">均衡调度</TagBadge>
              <TagBadge type="warn">1 条预警</TagBadge>
            </div>
          </div>
        </PanelCard>
      </div>
    </>
  );

  const renderForm = () => (
    <>
      <PageHead {...SECTION_META.form} meta={<TagBadge type="default">受控优先</TagBadge>} />
      <div className="demo-grid">
        <PanelCard className="span-2" title="Input 输入" subtitle="清除、单位、密码可见性">
          <div className="field-grid">
            <label className="field">
              <span>基础输入</span>
              <Input
                value={baseInput}
                onValueChange={setBaseInput}
                placeholder="请输入监测点名称"
                clearable
              />
            </label>
            <label className="field">
              <span>带单位</span>
              <Input
                value={unitInput}
                onValueChange={setUnitInput}
                placeholder="请输入流量"
                unit="m³/s"
                clearable
              />
            </label>
            <label className="field">
              <span>密码</span>
              <Input
                type="password"
                value={password}
                onValueChange={setPassword}
                placeholder="请输入密码"
                clearable
              />
            </label>
            <label className="field">
              <span>禁用</span>
              <Input defaultValue="206.20" unit="m" disabled />
            </label>
          </div>
        </PanelCard>

        <PanelCard title="InputNumber 数字" subtitle="步进、范围与单位">
          <div className="demo-block">
            <InputNumber
              value={numberValue}
              min={0}
              max={2000}
              step={10}
              unit="m³/s"
              onChange={setNumberValue}
            />
            <p className="demo-note">范围 0 – 2000，步进 10；到达边界时步进按钮自动禁用。</p>
          </div>
        </PanelCard>

        <PanelCard title="Select 选择" subtitle="键盘可操作的下拉面板">
          <div className="demo-block">
            <Select value={selectValue} options={SELECT_OPTIONS} onChange={setSelectValue} />
            <p className="demo-note">当前选择：{selectedOption?.label ?? '未选择'} · 支持方向键 / Enter / Esc。</p>
          </div>
        </PanelCard>

        <PanelCard className="span-2" title="DatePicker 日期" subtitle="日 / 月 / 年三种模式">
          <div className="field-grid">
            <label className="field">
              <span>日期模式</span>
              <DatePicker value={dateValue} onChange={setDateValue} />
            </label>
            <label className="field">
              <span>月份模式</span>
              <DatePicker mode="month" value={monthValue} onChange={setMonthValue} />
            </label>
            <label className="field">
              <span>年份模式</span>
              <DatePicker mode="year" value={yearValue} onChange={setYearValue} minYear={2015} maxYear={2035} />
            </label>
            <label className="field">
              <span>禁用</span>
              <DatePicker value={new Date(2026, 11, 2)} disabled />
            </label>
          </div>
        </PanelCard>

        <PanelCard
          className="span-2"
          title="Form / FormItem 表单"
          subtitle="两列栅格、标签宽度与校验提示"
          extra={<TagBadge type="info">columns = 2</TagBadge>}
        >
          <Form
            columns={2}
            labelWidth="78px"
            gap="16px"
            onSubmit={submitForm}
          >
            <FormItem label="用户名" required error={formError}>
              <Input
                value={form.username}
                invalid={Boolean(formError)}
                placeholder="请输入用户名"
                clearable
                onValueChange={(value) => {
                  setForm((current) => ({ ...current, username: value }));
                  if (formError) setFormError('');
                }}
              />
            </FormItem>
            <FormItem label="密码" required>
              <Input
                type="password"
                value={form.password}
                placeholder="请输入密码"
                clearable
                onValueChange={(value) => setForm((current) => ({ ...current, password: value }))}
              />
            </FormItem>
            <FormItem label="调度类型">
              <Select
                value={form.type}
                options={SELECT_OPTIONS}
                onChange={(value) => setForm((current) => ({ ...current, type: String(value) }))}
              />
            </FormItem>
            <FormItem label="备注" hint="选填，最多 120 个字符">
              <Input
                value={form.remark}
                placeholder="补充说明"
                clearable
                onValueChange={(value) => setForm((current) => ({ ...current, remark: value }))}
              />
            </FormItem>
            <div className="form-actions">
              <Button
                variant="ghost"
                onClick={() => {
                  setForm({ username: '', password: '', type: 'default', remark: '' });
                  setFormError('');
                }}
              >
                重置
              </Button>
              <Button type="submit">提交表单</Button>
            </div>
          </Form>
        </PanelCard>
      </div>
    </>
  );

  const renderData = () => (
    <>
      <PageHead {...SECTION_META.data} meta={<TagBadge type="default">双 Y 轴</TagBadge>} />
      <div className="demo-grid">
        <PanelCard title="TabGroup 标签组" subtitle="分段切换，支持方向键">
          <div className="tab-demo">
            <TabGroup
              tabs={TABS}
              value={tab}
              onChange={(value) => setTab(String(value))}
              aria-label="调度方案"
            />
            <div className="tab-panel">
              <div className="tab-panel-title">{TABS.find((item) => item.value === tab)?.label}</div>
              <p className="tab-panel-copy">{tabDetail.desc}</p>
              <InfoItem label="调度模式" value={tabDetail.mode} />
              <InfoItem label="目标水位" value={tabDetail.level} unit="m" />
            </div>
          </div>
        </PanelCard>

        <PanelCard title="调度指标" subtitle="当前方案的关键读数" extra={<TagBadge>只读</TagBadge>}>
          <div className="info-list">
            <InfoItem label="日均入库流量" value="1,240" unit="m³/s" />
            <InfoItem label="最高库水位" value="212.40" unit="m" />
            <InfoItem label="预警条数" value="1" unit="条" />
            <InfoItem label="方案版本" value="v3.2" />
          </div>
        </PanelCard>

        <PanelCard
          className="span-2 chart-panel"
          title="LineChart 折线图"
          subtitle="双 Y 轴、渐变面积、悬浮十字线"
          extra={
            <TagBadge type="info" dot>
              9 个采样点
            </TagBadge>
          }
        >
          <LineChart
            series={CHART_SERIES}
            xLabels={CHART_LABELS}
            yLeftLabel="m³/s"
            yRightLabel="m"
            yLeftMin={0}
            yLeftMax={12000}
            yRightMin={204}
            yRightMax={214}
            height={320}
          />
        </PanelCard>

        <PanelCard
          className="span-2"
          title="Table 数据表格"
          subtitle="多选、搜索、工具栏与空状态"
          extra={<TagBadge type="info">{filteredRows.length} 项</TagBadge>}
        >
          <Table
            columns={TABLE_COLUMNS}
            data={filteredRows}
            selectedKeys={selected}
            onSelectionChange={setSelected}
            toolbar={
              <div className="table-toolbar">
                <Input
                  className="table-search"
                  value={search}
                  onValueChange={setSearch}
                  placeholder="搜索监测项或类型"
                  clearable
                />
                <Button size="sm" icon={<PlusIcon />} onClick={() => setModalOpen(true)}>
                  新增阈值
                </Button>
                <div className="table-toolbar-spacer" />
                <Button variant="ghost" size="sm" onClick={() => setSelected([])}>
                  清空选择
                </Button>
              </div>
            }
            footer={
              <div className="table-footer">
                <span className="table-footer-text">已选择 {selected.length} 项</span>
                <div className="demo-row">
                  <Button variant="ghost" size="sm">
                    导出
                  </Button>
                  <Button variant="secondary" size="sm">
                    批量应用
                  </Button>
                </div>
              </div>
            }
          />
        </PanelCard>
      </div>
    </>
  );

  const renderFeedback = () => (
    <>
      <PageHead {...SECTION_META.feedback} meta={<TagBadge type="default">5 组示例</TagBadge>} />
      <div className="demo-grid">
        <PanelCard
          title="Tooltip 文字提示"
          subtitle="从底部浮现，上移并展开"
          extra={<TagBadge type="info">hover / focus</TagBadge>}
        >
          <div className="demo-block">
            <div className="feedback-stage">
              <div className="feedback-row">
                <span className="feedback-label">文字</span>
                <Tooltip
                  content="按最近 24 小时的入库流量自动推演，不修改原始调度方案。"
                  tone="info"
                >
                  <span className="feedback-target">预演口径</span>
                </Tooltip>
                <Tooltip
                  content="数据每 5 分钟同步一次；超过 6 小时未同步时会标记为过期。"
                  tone="warning"
                >
                  <span className="feedback-target feedback-target--warning">数据时效</span>
                </Tooltip>
              </div>
              <div className="feedback-row">
                <span className="feedback-label">部件</span>
                <Tooltip
                  content="保存当前调整，并写入右侧的调度历史。"
                  tone="success"
                  focusable={false}
                >
                  <Button variant="secondary" size="sm">
                    保存调度
                  </Button>
                </Tooltip>
                <Tooltip
                  content="此操作会清空当前画布，但不会删除已保存方案。"
                  tone="danger"
                  focusable={false}
                >
                  <Button variant="ghost" size="sm">
                    清空画布
                  </Button>
                </Tooltip>
              </div>
            </div>
            <p className="demo-note">
              提示底纹从目标底部出现，移动到目标上方并展开；文字在底纹接近就位后淡入。
            </p>
          </div>
        </PanelCard>

        <PanelCard
          title="Toast 轻提示"
          subtitle="直接复用 TaskStatus"
          extra={<TagBadge type="info">provider</TagBadge>}
        >
          <div className="demo-block">
            <p className="overlay-lead">
              点击后在右下角出现加载状态框，1 秒后切换为完成或失败灯带，并在 2.4 秒后自动收起。
            </p>
            <div className="demo-row">
              <Button size="sm" onClick={() => runToast('success')}>
                同步成功
              </Button>
              <Button size="sm" variant="danger" onClick={() => runToast('error')}>
                同步失败
              </Button>
            </div>
            <div className="overlay-specs">
              <TagBadge>loading / success</TagBadge>
              <TagBadge>auto dismiss</TagBadge>
            </div>
          </div>
        </PanelCard>

        <PanelCard
          className="span-2"
          title="Alert 警告提示"
          subtitle="从顶部展开并推动内容"
          extra={<TagBadge type="warn">push</TagBadge>}
        >
          <div className="demo-block">
            <div className="demo-row">
              <Button size="sm" onClick={() => setAlertOpen((open) => !open)}>
                {alertOpen ? '收起警告' : '显示警告'}
              </Button>
              <span className="demo-note">展开时，下方内容同步向下移动。</span>
            </div>
            <Alert
              open={alertOpen}
              tone="warning"
              title="调度窗口即将关闭"
              onClose={() => setAlertOpen(false)}
            >
              当前方案仍有 2 个闸门未确认，关闭窗口后将按默认开度执行。
            </Alert>
            <div className="alert-push-demo">
              <div className="alert-push-demo__title">方案明细</div>
              <p>这段内容位于 Alert 之后，Alert 展开时会被向下推开，收起后回到原位。</p>
            </div>
          </div>
        </PanelCard>

        <PanelCard
          title="Popconfirm 气泡确认"
          subtitle="点击按钮，在气泡内确认"
          extra={<TagBadge type="warn">confirm</TagBadge>}
        >
          <div className="demo-block">
            <p className="overlay-lead">
              气泡从按钮底部浮现并移动到按钮上方，展开到确认内容所需的尺寸；点击外部或 Esc 取消。
            </p>
            <div className="demo-row">
              <Popconfirm
                title="删除当前调度方案？"
                description="删除后无法恢复，当前画布也会被清空。"
                tone="danger"
                confirmText="删除"
                cancelText="保留"
                onConfirm={() => notify('调度方案已删除')}
                onCancel={() => notify('已取消删除')}
              >
                <Button variant="danger" size="sm">
                  删除方案
                </Button>
              </Popconfirm>
            </div>
            <p className="demo-note">确认/取消后气泡按展开路径反向收回。</p>
          </div>
        </PanelCard>

        <PanelCard
          title="Modal 模态弹窗"
          subtitle="中心淡入、背景虚化"
          extra={<TagBadge type="info">dialog</TagBadge>}
        >
          <div className="demo-block">
            <p className="overlay-lead">
              点击后从中心淡入圆角弹窗，背景同时模糊并轻微变暗；关闭时按原路径反向淡出。
            </p>
            <div className="overlay-actions">
              <Button size="sm" onClick={() => setModalOpen(true)}>
                打开阈值弹窗
              </Button>
            </div>
            <div className="overlay-specs">
              <TagBadge>blur backdrop</TagBadge>
              <TagBadge>reverse exit</TagBadge>
            </div>
          </div>
        </PanelCard>
      </div>
    </>
  );

  const renderOverlays = () => (
    <>
      <PageHead
        {...SECTION_META.overlays}
        meta={
          <TagBadge type="success" dot>
            Portal
          </TagBadge>
        }
      />
      <div className="demo-grid">
        <PanelCard
          title="Modal 弹窗"
          subtitle="遮罩、ESC、焦点圈定"
          extra={<TagBadge type="info">Dialog</TagBadge>}
        >
          <div className="demo-block">
            <p className="overlay-lead">
              使用 Portal 挂载到 body，打开时锁定页面滚动，Tab 焦点限制在弹窗内部。
            </p>
            <div className="overlay-specs">
              <TagBadge>focus trap</TagBadge>
              <TagBadge>ESC close</TagBadge>
              <TagBadge>scroll lock</TagBadge>
            </div>
            <div className="overlay-actions">
              <Button onClick={() => setModalOpen(true)}>打开阈值弹窗</Button>
            </div>
          </div>
        </PanelCard>

        <PanelCard title="StorageCurvePanel" subtitle="组合日期选择与双轴曲线">
          <div className="demo-block">
            <p className="overlay-lead">
              库容曲线的业务弹窗：年份切换复用 DatePicker 的年模式，图表直接组合 LineChart。
            </p>
            <div className="overlay-specs">
              <TagBadge>year picker</TagBadge>
              <TagBadge>dual axis</TagBadge>
            </div>
            <div className="overlay-actions">
              <Button variant="secondary" onClick={() => setCurveOpen(true)}>
                打开库容曲线
              </Button>
            </div>
          </div>
        </PanelCard>

        <PanelCard
          className="span-2"
          title="GateSchedulePanel"
          subtitle="列表、名称编辑与双曲线并排"
          extra={<TagBadge type="info">{gateList.length} 个方案</TagBadge>}
        >
          <div className="demo-block">
            <p className="overlay-lead">
              面向闸门调度的复合面板：左侧历史调度列表，右侧名称编辑与「当前应用 / 当前调度」两条曲线，底部操作区通过事件回调交给业务层。
            </p>
            <div className="overlay-specs">
              <TagBadge>controlled list</TagBadge>
              <TagBadge>inline edit</TagBadge>
              <TagBadge>composed charts</TagBadge>
            </div>
            <div className="overlay-actions">
              <Button onClick={() => setGateOpen(true)}>打开闸门调度</Button>
            </div>
          </div>
        </PanelCard>
      </div>
    </>
  );

  const renderPackaging = () => (
    <>
      <PageHead
        {...SECTION_META.packaging}
        meta={<TagBadge type="success" dot>Build verified</TagBadge>}
      />
      <div className="demo-grid">
        <PanelCard
          title="构建产物"
          subtitle="Rollup + esbuild，保留模块边界"
          extra={<TagBadge type="info">4 outputs</TagBadge>}
        >
          <div className="build-tree">
            {BUILD_OUTPUT.map(([path, description]) => (
              <div key={path} className="build-row">
                <CheckIcon />
                <span>{path}</span>
                <span className="muted">{description}</span>
              </div>
            ))}
          </div>
        </PanelCard>

        <PanelCard title="Tree-shaking" subtitle="按导入摇掉未使用组件" extra={<TagBadge>ESM</TagBadge>}>
          <div className="pack-card-body">
            <CodeBlock label="consumer.ts" code={TREE_SHAKING_CODE} />
            <p className="demo-note">
              JS 文件不引入样式、不注册全局变量，因此 `sideEffects` 只需要为 CSS 保留例外。
            </p>
          </div>
        </PanelCard>

        <PanelCard title="全量样式" subtitle="一个入口，适合快速接入">
          <div className="pack-card-body">
            <CodeBlock label="styles.css" code={FULL_STYLE_CODE} />
            <p className="demo-note">`styles.css` 由 base.css 与 25 份组件样式预拼接，无运行时 CSS-in-JS。</p>
          </div>
        </PanelCard>

        <PanelCard title="按需样式" subtitle="只带上用到的组件 CSS">
          <div className="pack-card-body">
            <CodeBlock label="styles/*.css" code={ON_DEMAND_STYLE_CODE} />
            <p className="demo-note">令牌只加载一次；也可以直接引用 `styles/base.css` + 任意组件文件。</p>
          </div>
        </PanelCard>

        <PanelCard className="span-2" title="包入口" subtitle="exports 映射与 peer dependency">
          <div className="pack-card-body">
            <CodeBlock label="package.json" code={PACKAGE_JSON_CODE} />
            <p className="demo-note">
              同时提供 `main` / `module` / `types` 与 `exports`。字面量 `sideEffects: false` 会让打包器连同 CSS
              导入一起摇掉，所以这里只把 CSS 声明为副作用面。
            </p>
          </div>
        </PanelCard>

        <PanelCard className="span-2" title="验证" subtitle="构建、类型与树摇检查">
          <div className="pack-grid">
            <div className="pack-card-body">
              <ul className="check-list">
                <li>
                  <CheckIcon />
                  `npm run build`：Rollup 双格式 + tsc 声明 + 样式预构建
                </li>
                <li>
                  <CheckIcon />
                  `npm run typecheck`：React 19 严格模式类型检查
                </li>
                <li>
                  <CheckIcon />
                  `npm run test:pack`：ESM / CJS 导入与 Button-only 树摇验证
                </li>
                <li>
                  <CheckIcon />
                  `npm run build:demo`：Vite 演示站生产构建
                </li>
              </ul>
            </div>
            <div className="pack-card-body">
              <div className="build-tree">
                <div className="build-row">
                  <span className="muted">$</span>
                  <span>npm run build && npm run test:pack</span>
                </div>
              </div>
              <p className="demo-note">
                样式文件保持可读、未压缩，交由使用方的打包器统一压缩；产物内不包含任何全局 reset。
              </p>
              <CodeBlock
                label="shell"
                code={'npm run build\nnpm run typecheck\nnpm run test:pack'}
              />
            </div>
          </div>
        </PanelCard>
      </div>
    </>
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <BrandIcon />
          </span>
          <span className="brand-text">
            <span className="brand-name">Flood UI</span>
            <span className="brand-meta">Reservoir design system</span>
          </span>
        </div>

        <nav className="side-nav" aria-label="组件目录">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="nav-group" style={{ display: 'contents' }}>
              <span className="nav-label">{group.label}</span>
              {group.items.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`nav-link${section === item.id ? ' is-active' : ''}`}
                  aria-current={section === item.id ? 'page' : undefined}
                >
                  <span className="nav-icon">
                    <NavIcon name={item.icon} />
                  </span>
                  {item.label}
                  {item.count && <span className="nav-count">{item.count}</span>}
                </a>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="stack-badges">
            <span>React 19</span>
            <span>TypeScript</span>
            <span>Rollup</span>
            <span>Esm / Cjs</span>
          </div>
          <p className="sidebar-note">预打包样式 · 按需引入 · 无运行时依赖</p>
        </div>
      </aside>

      <div className="shell">
        <header className="topbar">
          <div className="crumbs">
            <span>黄前水库预演预案平台</span>
            <span className="sep">/</span>
            <strong>{SECTION_LABELS[section]}</strong>
          </div>
          <div className="topbar-meta">
            <span className="build-status">
              <i />
              构建通过
            </span>
            <span className="version-tag">v0.3.0</span>
          </div>
        </header>

        <main className="page">
          {section === 'overview' && renderOverview()}
          {section === 'basic' && renderBasic()}
          {section === 'form' && renderForm()}
          {section === 'data' && renderData()}
          {section === 'feedback' && renderFeedback()}
          {section === 'overlays' && renderOverlays()}
          {section === 'packaging' && renderPackaging()}

          <footer className="page-footer">
            <span>Flood UI · React 19 + TypeScript · 黄前水库预演预案平台</span>
            <span>Rollup / ESM + CJS / prebuilt CSS</span>
          </footer>
        </main>
      </div>

      <div className={`toast${notice ? ' is-visible' : ''}`} role="status" aria-live="polite">
        {notice && (
          <>
            <CheckIcon />
            {notice}
          </>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="新增阈值信息"
        width={440}
        confirmText="保存阈值"
        onConfirm={confirmThreshold}
      >
        <div className="demo-block">
          <p className="demo-note">阈值会参与预演告警判断，请填写大于 0 的数值。</p>
          <ThresholdForm value={threshold} onChange={setThreshold} />
        </div>
      </Modal>

      <StorageCurvePanel
        open={curveOpen}
        onClose={() => setCurveOpen(false)}
        year={curveYear}
        onYearChange={(year) => {
          setCurveYear(year);
          notify(`已切换到 ${year} 年`);
        }}
      />

      <GateSchedulePanel
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        list={gateList}
        currentId={gateCurrent}
        onSelect={(item) => setGateCurrent(item.id)}
        onCreate={createGate}
        onApply={(item) => {
          setGateOpen(false);
          notify(`已应用「${item?.name ?? '当前调度'}」`);
        }}
        onEdit={() => notify('可直接在右侧修改调度名称')}
        onRemove={removeGate}
        onSave={saveGate}
        onDuplicate={duplicateGate}
        onCompare={() => notify('调度对比：已准备 2 个方案')}
        onNameChange={({ id, name }) => updateGateName(id, name)}
      />
    </div>
  );
}
